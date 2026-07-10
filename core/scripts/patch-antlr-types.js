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

/**
 * This script is used to correct the import paths of the antlr4 library.
 * It should be fixed from the antlr4 library itself.
 */

import Path from "node:path";
import Fs from "node:fs/promises";

import { Project } from "ts-morph";

const isDebug = process.argv.includes("--debug");
const nodeModulesDir = Path.resolve(process.argv[2]);

if (!nodeModulesDir) {
	throw new Error("Please provide the path to the node_modules directory");
}

if (!(await checkDirectory(nodeModulesDir))) {
	throw new Error("The provided path is not a directory");
}

function log(...args) {
	if (isDebug) {
		console.log(...args);
	}
}

console.log(`Patching antlr package under node_modules directory: ${nodeModulesDir}`);

const project = new Project();

for await (const entry of Fs.glob(`${Path.join(nodeModulesDir, "antlr4", "src", "antlr4")}/**/*.d.ts`)) {
	project.addSourceFileAtPath(entry);
}

for (const sourceFile of project.getSourceFiles()) {
	const filePath = sourceFile.getFilePath();
	log();

	log(`=== Migrating file ${filePath} ===`);

	for (const importDecl of sourceFile.getImportDeclarations()) {
		const specifier = importDecl.getModuleSpecifierValue();
		log();

		log(`Migrating import: ${specifier}`);

		const migratedSpecifier = await migrateImport({ specifier, filePath });

		if (migratedSpecifier !== specifier) {
			log(`Migrated import:  ${migratedSpecifier}`);
			importDecl.setModuleSpecifier(migratedSpecifier);
		}
	}

	for (const exportDecl of sourceFile.getExportDeclarations()) {
		const specifier = exportDecl.getModuleSpecifierValue();

		if (!specifier) {
			continue;
		}

		log(`Migrating ${specifier}`);
		const migratedSpecifier = await migrateImport({ specifier, filePath });
		log(`\nCurrent: ${specifier}\nMigrate: ${migratedSpecifier}\n\n`);
		exportDecl.setModuleSpecifier(migratedSpecifier);
	}
}

await project.save();

console.log("✓ Patch completed successfully!");

async function migrateImport(context) {
	const { specifier, filePath } = context;
	const baseFilePath = Path.resolve(Path.dirname(filePath), specifier);

	if (specifier.endsWith(".js")) {
		return specifier;
	}

	const checkingFilePath = Path.join(baseFilePath + ".d.ts");
	log("Checking file: " + checkingFilePath);

	if (await checkFile(checkingFilePath)) {
		log("Found file: " + checkingFilePath);

		return specifier + ".js";
	}

	const indexFilePath = Path.join(baseFilePath, "index.d.ts");
	log("Checking file: " + indexFilePath);

	if (await checkFile(indexFilePath)) {
		log("Found file: " + indexFilePath);

		return specifier + "/index.js";
	}

	throw new Error(`Cannot migrate ${specifier} in ${filePath}`);
}

async function checkFile(path) {
	try {
		const stats = await Fs.stat(path);

		return stats.isFile();
	} catch (e) {
		return false;
	}
}

export async function checkDirectory(path) {
	try {
		const stats = await Fs.stat(path);

		return stats.isDirectory();
	} catch {
		return false;
	}
}
