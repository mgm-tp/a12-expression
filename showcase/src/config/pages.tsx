// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { type BaseThemeConfig } from "@com.mgmtp.a12.widgets/widgets-core";

import { type ExpressionOutputPropsFactory } from "../views/utils/output-props-factory.js";

import { BundleConfig } from "./pages/bundle-config.js";
import { NestedExpConfigs } from "./pages/nested-exp-config.js";
import { PersonConfig } from "./pages/person-config.js";
import { ProductConfig } from "./pages/product-config.js";

export interface PageConfig {
	name: string;
	title: string;
	modelPath: string;
	initialExpression: string;
	replacers?: Record<string, (theme: BaseThemeConfig) => string>;
	expressionOutputPropsFactory?: ExpressionOutputPropsFactory;
}

export const PAGE_CONFIGS: PageConfig[] = [
	PersonConfig,
	ProductConfig,
	BundleConfig,
	...NestedExpConfigs
];
