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

import { type DefaultThemeType } from "@com.mgmtp.a12.widgets/widgets-core";

import { BundleConfig } from "./pages/bundle-config.js";
import { PersonConfig } from "./pages/person-config.js";
import { ProductConfig } from "./pages/product-config.js";
import { NestedExpConfigs } from "./pages/nested-exp-config.js";
import { type ExpressionOutputPropsFactory } from "../views/utils/output-props-factory.js";

export interface PageConfig {
	name: string;
	title: string;
	modelPath: string;
	initialExpression: string;
	replacers?: Record<string, (theme: DefaultThemeType) => string>;
	expressionOutputPropsFactory?: ExpressionOutputPropsFactory;
}

export const PAGE_CONFIGS: PageConfig[] = [PersonConfig, ProductConfig, BundleConfig, ...NestedExpConfigs];
