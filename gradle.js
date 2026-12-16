// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import ChildProcess from "node:child_process";
import Process from "node:process";

// This repo carries no Gradle wrapper -- CI and local builds both take gradle from PATH.
const child = ChildProcess.spawn("gradle", Process.argv.slice(2), {
	stdio: "inherit",
	shell: Process.platform === "win32"
});
child.on("error", error => {
	// eslint-disable-next-line no-console
	console.error("Failed to start Gradle:", error);
	Process.exit(1);
});
child.on("exit", code => Process.exit(code ?? 1));
