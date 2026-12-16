// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "jsdom",
		coverage: {
			enabled: true,
			provider: "v8",
			reporter: ["text", "json", "html", "text-summary"],
			reportsDirectory: "./target/coverage",
			include: ["src"],
			exclude: ["*.g4"]
		},
		globals: true
	}
});
