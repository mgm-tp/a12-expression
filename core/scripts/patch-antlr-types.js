// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

/**
 * This script is used to correct the import paths of the antlr4 library.
 * It should be fixed from the antlr4 library itself.
 */

import Fs from "node:fs/promises";
import Path from "node:path";

import { Project } from "ts-morph";

const isDebug = process.argv.includes("--debug");
const nodeModulesDir = Path.resolve(process.argv[2]);

if (!nodeModulesDir) {
	throw new Error("Please provide the path to the node_modules directory");
}

if (!(await isType(nodeModulesDir, "isDirectory"))) {
	throw new Error("The provided path is not a directory");
}

function log(...args) {
	if (isDebug) {
		console.log(...args);
	}
}

console.log(`Patching antlr package under node_modules directory: ${nodeModulesDir}`);

const project = new Project();

for await (const entry of Fs.glob(
	`${Path.join(nodeModulesDir, "antlr4", "src", "antlr4")}/**/*.d.ts`
)) {
	project.addSourceFileAtPath(entry);
}

for (const sourceFile of project.getSourceFiles()) {
	const filePath = sourceFile.getFilePath();

	log(`=== Migrating file ${filePath} ===`);

	const declarations = [
		...sourceFile.getImportDeclarations(),
		...sourceFile.getExportDeclarations()
	];

	for (const declaration of declarations) {
		const specifier = declaration.getModuleSpecifierValue();

		if (!specifier) {
			continue;
		}

		const migratedSpecifier = await migrateImport({ specifier, filePath });

		if (migratedSpecifier !== specifier) {
			log(`Migrated ${specifier} to ${migratedSpecifier}`);
			declaration.setModuleSpecifier(migratedSpecifier);
		}
	}
}

await project.save();

console.log("✓ Patch completed successfully!");

async function migrateImport(context) {
	const { specifier, filePath } = context;

	if (specifier.endsWith(".js")) {
		return specifier;
	}

	const baseFilePath = Path.resolve(Path.dirname(filePath), specifier);

	if (await isType(`${baseFilePath}.d.ts`, "isFile")) {
		return `${specifier}.js`;
	}

	if (await isType(Path.join(baseFilePath, "index.d.ts"), "isFile")) {
		return `${specifier}/index.js`;
	}

	throw new Error(`Cannot migrate ${specifier} in ${filePath}`);
}

/** Whether `path` exists and is of the given kind; a missing path is simply not of that kind. */
async function isType(path, kind) {
	try {
		return (await Fs.stat(path))[kind]();
	} catch {
		return false;
	}
}
