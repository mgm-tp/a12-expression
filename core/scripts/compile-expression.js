// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { exec } from "node:child_process";
import Fs from "node:fs";
import { createWriteStream } from "node:fs";
import FsPromises from "node:fs/promises";
import Path from "node:path";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";

const execAsync = promisify(exec);

const PROJECT_DIR = Path.join(import.meta.dirname, "..");

const packageJsonPath = Path.join(PROJECT_DIR, "package.json");
const packageJson = JSON.parse(await FsPromises.readFile(packageJsonPath, "utf-8"));
const ANTLR_VERSION = packageJson.dependencies.antlr4.replace(/^[\^~]/, "");

const ANTLR_JAR_DIR = Path.join(PROJECT_DIR, "target", "antlr");
const ANTLR_JAR_FILE_NAME = `antlr-${ANTLR_VERSION}-complete.jar`;
const ANTLR_JAR_FILE_PATH = Path.join(ANTLR_JAR_DIR, ANTLR_JAR_FILE_NAME);
const ANTLR_DOWNLOAD_URL = `https://www.antlr.org/download/${ANTLR_JAR_FILE_NAME}`;

const MAX_LINT_PASSES = 10;

const generatedDir = Path.join(PROJECT_DIR, "src", "internal", "generated");
const grammarFile = Path.join(PROJECT_DIR, "src", "Expression.g4");

/** Runs a command, forwarding whatever it wrote even when it failed. */
async function run(command) {
	try {
		const { stdout, stderr } = await execAsync(command);
		if (stdout) {
			console.log(stdout);
		}
		if (stderr) {
			console.error(stderr);
		}
	} catch (error) {
		if (error.stdout) {
			console.log(error.stdout);
		}
		if (error.stderr) {
			console.error(error.stderr);
		}
		throw error;
	}
}

async function downloadAntlrJar() {
	if (Fs.existsSync(ANTLR_JAR_FILE_PATH)) {
		console.log(`ANTLR jar already exists at ${ANTLR_JAR_FILE_PATH}`);
		return;
	}

	await FsPromises.mkdir(ANTLR_JAR_DIR, { recursive: true });

	console.log(`Downloading ANTLR ${ANTLR_VERSION} from ${ANTLR_DOWNLOAD_URL}...`);

	const response = await fetch(ANTLR_DOWNLOAD_URL);
	if (!response.ok) {
		throw new Error(`Failed to download: ${response.statusText}`);
	}

	await pipeline(response.body, createWriteStream(ANTLR_JAR_FILE_PATH));
}

async function generateLexerAndParser() {
	await FsPromises.mkdir(generatedDir, { recursive: true });

	await run(
		`java -jar "${ANTLR_JAR_FILE_PATH}" -Dlanguage=TypeScript -Xexact-output-dir -o "${generatedDir}" "${grammarFile}"`
	);
}

async function pruneUnusedAntlrFiles() {
	const files = await FsPromises.readdir(generatedDir);

	for (const file of files) {
		if (file.endsWith(".interp") || file.endsWith(".tokens")) {
			await FsPromises.unlink(Path.join(generatedDir, file));
		}
	}
}

async function removeUnusedTypes() {
	const parserJsFile = Path.join(generatedDir, "ExpressionParser.ts");
	const parserContent = await FsPromises.readFile(parserJsFile, "utf-8");

	await FsPromises.writeFile(
		parserJsFile,
		parserContent.replace("type int = number;", ""),
		"utf-8"
	);
}

async function removeUnusedImports() {
	// oxlint skips gitignored directories, so the generated files are passed explicitly
	const files = [];
	for await (const filePath of FsPromises.glob(Path.join(generatedDir, "*.ts"))) {
		files.push(`"${filePath}"`);
	}

	// each --fix pass removes one unused specifier per import declaration, and oxlint exits
	// non-zero while any remain, so the output is read rather than the exit code
	const command = `pnpm oxlint ${files.join(" ")} --fix`;
	for (let pass = 0; pass < MAX_LINT_PASSES; pass++) {
		const { stdout = "", stderr = "" } = await execAsync(command).catch(error => error);
		if (!`${stdout}${stderr}`.includes("no-unused-vars")) {
			return;
		}
	}

	throw new Error(`Unused imports remain after ${MAX_LINT_PASSES} oxlint passes`);
}

async function addImportExtensions() {
	for await (const filePath of FsPromises.glob(Path.join(generatedDir, "*.ts"))) {
		const content = await FsPromises.readFile(filePath, { encoding: "utf-8" });
		await FsPromises.writeFile(filePath, content.replaceAll(/"(\..+)(?<!\.js)"/g, `"$1.js"`));
	}
}

const STEPS = [
	["Checking ANTLR jar", downloadAntlrJar],
	["Generating lexer and parser", generateLexerAndParser],
	["Pruning unused ANTLR files", pruneUnusedAntlrFiles],
	["Removing unused types", removeUnusedTypes],
	["Removing unused imports with oxlint", removeUnusedImports],
	["Adding import extensions", addImportExtensions]
];

console.log("Starting compilation of expression language...");

for (const [index, [description, step]] of STEPS.entries()) {
	console.log(`Step ${index}: ${description}...`);

	try {
		await step();
	} catch (error) {
		console.error(`✗ ${description} failed:`, error.message);
		process.exit(1);
	}

	console.log(`✓ ${description}`);
}

console.log("Expression language compiled successfully!");
