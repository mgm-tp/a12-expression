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

import * as React from "react";
import * as ReactDom from "react-dom/server";
import { StyleSheetManager, ThemeProvider } from "styled-components";

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type ExpressionOutput } from "@com.mgmtp.a12.expression/expression-core";
import { DocumentServiceFactory, type GroupInstance } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { noop, type DefaultThemeType, Checkbox, shouldForwardProp } from "@com.mgmtp.a12.widgets/widgets-core";

import { type PageConfig } from "../pages.js";
import { defaultExpressionOutputPropsFactory } from "../../views/utils/output-props-factory.js";

const BOOLEAN_TOKEN = {
	TRUE: "%%TRUE%%",
	FALSE: "%%FALSE%%"
};

const ReadonlyCheckbox: React.FC<{ checked?: boolean; theme: DefaultThemeType }> = ({ theme, checked }) => {
	return (
		<StyleSheetManager shouldForwardProp={shouldForwardProp}>
			<ThemeProvider theme={theme}>
				<Checkbox checked={!!checked} onChange={noop} readonly disabled />
			</ThemeProvider>
		</StyleSheetManager>
	);
};

const replacers: PageConfig["replacers"] = {
	[BOOLEAN_TOKEN.TRUE]: (theme) => ReactDom.renderToString(<ReadonlyCheckbox theme={theme} checked={true} />),
	[BOOLEAN_TOKEN.FALSE]: (theme) => ReactDom.renderToString(<ReadonlyCheckbox theme={theme} checked={true} />)
};

export const BundleConfig: PageConfig = {
	title: "Bundle",
	name: "bundle",
	modelPath: "bundle/DomainBundle",
	replacers,
	expressionOutputPropsFactory: (params): ExpressionOutput.Props => {
		const { documentModel, document } = params;

		const defaultProps = defaultExpressionOutputPropsFactory(params);

		return {
			...defaultProps,
			noMarkup: true,
			ignoreFieldTextPatterns: Object.keys(replacers),
			fieldFormatter(path) {
				const documentService = new DocumentServiceFactory().getDocumentService();
				const documentModelSearchService = new DocumentServiceFactory().getDocumentModelSearchService(documentModel);

				const field = documentModelSearchService.getByPath(path);
				if (field?.type !== "Field") {
					throw new Error("Invalid field path: " + ModelPath.toString(path));
				}

				if (field.fieldType.type === "BooleanType" || field.fieldType.type === "ConfirmType") {
					const value = documentService.getAssignedObject(document as GroupInstance, path) ?? null;

					return value ? BOOLEAN_TOKEN.TRUE : BOOLEAN_TOKEN.FALSE;
				}

				return defaultProps.fieldFormatter(path);
			}
		};
	},
	initialExpression: `
kontext(bundle) {
	[name] " (" [price] "$)"

	"***"

	[inStock]
}`.trim()
};
