// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import Path from "node:path";

import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

import PackageJson from "./package.json" with { type: "json" };

const PATH = {
	PUBLIC: Path.join(import.meta.dirname, "resources", "public"),
	HTML: Path.join(import.meta.dirname, "resources", "public", "index.html"),
	MODELS: Path.join(import.meta.dirname, "resources", "models"),
	ENTRY: Path.join(import.meta.dirname, "src", "index.tsx"),
	OUTPUT: Path.join(import.meta.dirname, "dist"),
	NODE_MODULES: Path.join(import.meta.dirname, "node_modules")
};

const config: ReturnType<typeof defineConfig> = defineConfig(({ command }) => {
	const isProd = command === "build";

	return {
		plugins: [pluginReact()],

		source: {
			entry: {
				index: PATH.ENTRY
			},
			define: {
				__VERSION__: JSON.stringify(PackageJson.version),
				SC_DISABLE_SPEEDY: false
			}
		},
		resolve: {
			alias: {
				"react-dnd": Path.join(PATH.NODE_MODULES, "react-dnd"),
				react: Path.join(PATH.NODE_MODULES, "react"),
				"react-dom": Path.join(PATH.NODE_MODULES, "react-dom"),
				"styled-components": Path.join(PATH.NODE_MODULES, "styled-components"),
				...computeA12PackagesAlias()
			}
		},

		html: {
			template: PATH.HTML
		},

		output: {
			assetPrefix: "auto",
			distPath: { root: PATH.OUTPUT },
			copy: [{ from: PATH.MODELS, to: "models" }]
		},

		server: {
			host: "0.0.0.0",
			port: 16000,
			publicDir: [{ name: PATH.PUBLIC }],
			static: [PATH.MODELS],
			hmr: true
		},

		tools: {
			rspack: (config, { appendPlugins }) => {
				config.devtool = isProd ? "source-map" : "inline-source-map";

				config.resolve = config.resolve || {};
				config.resolve.fallback = { ...(config.resolve.fallback || {}), fs: false };
			}
		},

		performance: { chunkSplit: { strategy: "split-by-experience" } }
	};
});

function computeA12PackagesAlias() {
	return Object.keys(PackageJson as Record<string, any>).reduce<Record<string, string>>(
		(alias, key) => {
			if (key.startsWith("@com.mgmtp.a12.")) {
				alias[key] = Path.resolve(PATH.NODE_MODULES, key);
			}
			return alias;
		},
		{}
	);
}

export default config;
