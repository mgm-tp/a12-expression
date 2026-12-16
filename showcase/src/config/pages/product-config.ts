// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { defaultExpressionOutputPropsFactory } from "../../views/utils/output-props-factory.js";
import { type PageConfig } from "../pages.js";

export const ProductConfig: PageConfig = {
	title: "Product",
	name: "product",
	modelPath: "product/DomainProduct",
	expressionOutputPropsFactory: params => ({
		...defaultExpressionOutputPropsFactory(params),
		noMarkup: true
	}),
	initialExpression: `
kontext(product) {
	[name]
	" ("
	kontext(logistics) {
		kontext(weight) {
			[weightValue] " " [weightUnit]
		}
	}
	")"
          
    [description]

    "Available: " [inStock]
}`.trim()
};
