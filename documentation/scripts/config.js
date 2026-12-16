// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import Path from "node:path";

const createConfig = () => {
	const projectDir = Path.join(import.meta.dirname, "..", "..");
	const documentationDir = Path.resolve(projectDir, "documentation");

	const srcDir = Path.resolve(documentationDir, "src");
	const assetsDir = Path.resolve(srcDir, "assets");
	const typedocDir = Path.resolve(assetsDir, "generated", "typedoc");
	const buildDir = Path.resolve(documentationDir, "build");

	const grammarFile = "Expression.g4";

	const coreDir = Path.resolve(projectDir, "core", "src");

	return {
		srcDir,
		coreDir,
		buildDir,
		assetsDir,
		typedocDir,
		srcGrammarFile: Path.resolve(coreDir, grammarFile),
		outGrammarFile: Path.resolve(assetsDir, "generated", grammarFile)
	};
};

export default createConfig();
