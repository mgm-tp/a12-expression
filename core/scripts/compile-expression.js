/*
 * SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
 *
 * Copyright (c) 2012-2026 mgm technology partners GmbH
 *
 * Dual License
 * ------------
 * This source file is part of the mgm A12 Platform and available under
 * a choice of two different licenses:
 *
 * 1. Open-Source License - EUPL v1.2
 *    You may redistribute and/or modify this file under the terms of the
 *    European Union Public License, version 1.2 - see https://eupl.eu/.
 *
 * 2. Commercial License
 *    Alternatively, you may obtain a commercial license from
 *    mgm technology partners GmbH, that permits use of this software
 *    under different terms (including support and maintenance services).
 *
 *    Please contact a12-license@mgm-tp.com for more information.
 *
 * You must select and comply with exactly one of the above license options.
 *
 * Warranty Disclaimer (applies to either option)
 * ----------------------------------------------
 * THIS SOFTWARE IS PROVIDED "AS IS" AND WITHOUT WARRANTY OF ANY KIND,
 * WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NON-INFRINGEMENT, EXCEPT WHERE SUCH DISCLAIMERS ARE HELD TO BE
 * LEGALLY INVALID. SEE THE RESPECTIVE LICENSE TEXT FOR DETAILS.
 */

import Fs from "node:fs";
import Path from "node:path";
import { promisify } from "node:util";
import FsPromises from "node:fs/promises";
import { exec } from "node:child_process";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";

const execAsync = promisify(exec);

const PROJECT_DIR = Path.join(import.meta.dirname, "..");

const packageJsonPath = Path.join(PROJECT_DIR, "package.json");
const packageJson = JSON.parse(await FsPromises.readFile(packageJsonPath, "utf-8"));
const ANTLR_VERSION = packageJson.dependencies.antlr4.replace(/^[\^~]/, "");

const ANTLR_JAR_DIR = Path.join(PROJECT_DIR, "target", "antlr");
const ANTLR_JAR_FILE_NAME = `antlr-${ANTLR_VERSION}-complete.jar`;
const ANTLR_JAR_FILE_PATH = Path.join(ANTLR_JAR_DIR, ANTLR_JAR_FILE_NAME);
const ANTLR_DOWNLOAD_URL = `https://www.antlr.org/download/${ANTLR_JAR_FILE_NAME}`;

const generatedDir = Path.join(PROJECT_DIR, "src", "internal", "generated");
const grammarFile = Path.join(PROJECT_DIR, "src", "Expression.g4");

async function downloadAntlrJar() {
	console.log("Step 0: Checking ANTLR jar...");
	try {
		if (Fs.existsSync(ANTLR_JAR_FILE_PATH)) {
			console.log(`✓ ANTLR jar already exists at ${ANTLR_JAR_FILE_PATH}`);
			return;
		}

		await FsPromises.mkdir(ANTLR_JAR_DIR, { recursive: true });

		console.log(`Downloading ANTLR ${ANTLR_VERSION} from ${ANTLR_DOWNLOAD_URL}...`);

		const response = await fetch(ANTLR_DOWNLOAD_URL);
		if (!response.ok) {
			throw new Error(`Failed to download: ${response.statusText}`);
		}

		await pipeline(response.body, createWriteStream(ANTLR_JAR_FILE_PATH));
		console.log(`✓ ANTLR jar downloaded to ${ANTLR_JAR_FILE_PATH}`);
	} catch (error) {
		console.error("✗ Error downloading ANTLR jar:", error.message);
		process.exit(1);
	}
}

/**
 * Step 1: Generate lexer and parser using ANTLR
 */
async function generateLexerAndParser() {
	console.log("Step 1: Generating lexer and parser...");
	try {
		await FsPromises.mkdir(generatedDir, { recursive: true });

		const command = `java -jar "${ANTLR_JAR_FILE_PATH}" -Dlanguage=TypeScript -Xexact-output-dir -o "${generatedDir}" "${grammarFile}"`;

		const { stdout, stderr } = await execAsync(command);
		if (stdout) {
			console.log(stdout);
		}
		if (stderr) {
			console.error(stderr);
		}

		console.log("✓ Lexer and parser generated");
	} catch (error) {
		console.error("✗ Error generating lexer and parser:", error.message);
		if (error.stdout) {
			console.log(error.stdout);
		}
		if (error.stderr) {
			console.error(error.stderr);
		}
		process.exit(1);
	}
}

async function pruneUnusedAntlrFiles() {
	console.log("Step 2: Pruning unused ANTLR files...");
	try {
		const files = await FsPromises.readdir(generatedDir);
		for (const file of files) {
			if (file.endsWith(".interp") || file.endsWith(".tokens")) {
				await FsPromises.unlink(Path.join(generatedDir, file));
			}
		}
		console.log("✓ Unused ANTLR files pruned");
	} catch (error) {
		console.error("✗ Error pruning unused ANTLR files:", error.message);
		process.exit(1);
	}
}

async function removeUnusedTypes() {
	console.log("Step 3: Removing unused types...");
	try {
		const parserJsFile = Path.join(generatedDir, "ExpressionParser.ts");
		const parserContent = await FsPromises.readFile(parserJsFile, "utf-8");
		const newParser = parserContent.replace("type int = number;", "");
		await FsPromises.writeFile(parserJsFile, newParser, "utf-8");
		console.log("✓ Unused types removed");
	} catch (error) {
		console.error("✗ Error removing unused types:", error.message);
		process.exit(1);
	}
}

async function removeUnusedImports() {
	console.log("Step 4: Removing unused imports with ESLint...");
	try {
		const { stdout, stderr } = await execAsync(`pnpm eslint ${generatedDir} --fix --quiet`);
		if (stdout) {
			console.log(stdout);
		}
		if (stderr) {
			console.error(stderr);
		}
		console.log("✓ Unused imports removed");
	} catch (error) {
		console.error("✗ Error removing unused imports:", error.message);
		if (error.stdout) {
			console.log(error.stdout);
		}
		if (error.stderr) {
			console.error(error.stderr);
		}
		process.exit(1);
	}
}

async function addImportExtensions() {
	console.log("Step 5: Adding import extensions...");
	try {
		const pattern = "src/internal/generated/*.ts";

		for await (const filePath of FsPromises.glob(`${Path.join(process.cwd(), pattern)}`)) {
			const content = await FsPromises.readFile(filePath, { encoding: "utf-8" });
			await FsPromises.writeFile(filePath, content.replaceAll(/"(\..+)(?<!\.js)"/g, `"$1.js"`));
		}
		console.log("✓ Import extensions added");
	} catch (error) {
		console.error("✗ Error adding import extensions:", error.message);
		process.exit(1);
	}
}

async function main() {
	console.log("Starting compilation of expression language...");

	await downloadAntlrJar();
	await generateLexerAndParser();
	await pruneUnusedAntlrFiles();
	await removeUnusedTypes();
	await removeUnusedImports();
	await addImportExtensions();

	console.log("Expression language compiled successfully!");
}

main().catch((error) => {
	console.error("✗ Unexpected error:", error.message);
	process.exit(1);
});
