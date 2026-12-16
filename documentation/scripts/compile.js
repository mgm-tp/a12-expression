// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import Fs from "node:fs/promises";
import Path from "node:path";

import asciidoctor0 from "asciidoctor";

import Config from "./config.js";
import { initialize } from "./initialize.js";
import { handleAsciidoctorErrors } from "./utils.js";

const asciidoctor = asciidoctor0();

import packageJson from "../package.json" with { type: "json" };

async function buildDocs() {
	const memoryLogger = asciidoctor.MemoryLogger.create();
	asciidoctor.LoggerManager.setLogger(memoryLogger);

	await initialize();

	asciidoctor.convertFile(Path.resolve(Config.srcDir, "index.adoc"), {
		to_dir: Config.buildDir,
		mkdirs: true,
		safe: 0,
		attributes: {
			icons: "font",
			toclevels: 5,
			["toc-title"]: "Table of Contents",
			toc: "left",
			doctype: "article",
			["source-linenums-option"]: true,
			tabsize: 2,
			sectnums: true,
			sectanchors: true,
			sectlinks: true,
			experimental: true,
			sectids: true,
			encoding: "utf-8",
			lang: "en",
			fragment: true,
			xrefstyle: "short",
			standalone: true,
			revnumber: packageJson.version,
			author: "Expressions Product Team"
		}
	});
	handleAsciidoctorErrors(memoryLogger);

	await Fs.cp(Config.typedocDir, Path.join(Config.buildDir, "assets", "generated", "typedoc"), {
		recursive: true
	});
	await Fs.cp(
		Path.join(Config.assetsDir, "images"),
		Path.join(Config.buildDir, "assets", "images"),
		{
			recursive: true
		}
	);
}

buildDocs()
	.then(() => console.log("Build documentation successfully!"))
	.catch(e => {
		console.error(e);
		process.exit(1);
	});
