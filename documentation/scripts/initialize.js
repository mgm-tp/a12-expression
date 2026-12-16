// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import Fs from "node:fs/promises";
import Path from "node:path";

import { IndentationText, Project } from "ts-morph";

import Config from "./config.js";

export async function initialize() {
	await Fs.cp(Config.srcGrammarFile, Config.outGrammarFile);

	// Copy Interpreter API
	const project = new Project({ manipulationSettings: { indentationText: IndentationText.Tab } });
	const interpreterPath = Path.join(Config.assetsDir, "generated", "interpreter.ts");

	const interpreterFile = project.addSourceFileAtPath(
		Path.join(Config.coreDir, "internal", "interpreter.ts")
	);

	const namespace = interpreterFile.getModule("ExpressionInterpreter");
	await Fs.writeFile(interpreterPath, namespace?.getText() ?? "", "utf-8");
}
