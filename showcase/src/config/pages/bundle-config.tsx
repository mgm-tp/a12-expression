// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";
import * as ReactDom from "react-dom/server";
import { StyleSheetManager, ThemeProvider } from "styled-components";

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type ExpressionOutput } from "@com.mgmtp.a12.expression/expression-core";
import { DocumentServiceFactory, type GroupInstance } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	noop,
	type BaseThemeConfig,
	Checkbox,
	shouldForwardProp
} from "@com.mgmtp.a12.widgets/widgets-core";

import { defaultExpressionOutputPropsFactory } from "../../views/utils/output-props-factory.js";
import { type PageConfig } from "../pages.js";

const BOOLEAN_TOKEN = {
	TRUE: "%%TRUE%%",
	FALSE: "%%FALSE%%"
};

const ReadonlyCheckbox: React.FC<{ checked?: boolean; theme: BaseThemeConfig }> = ({
	theme,
	checked
}) => {
	return (
		<StyleSheetManager shouldForwardProp={shouldForwardProp}>
			<ThemeProvider theme={theme}>
				<Checkbox checked={!!checked} onChange={noop} readonly disabled />
			</ThemeProvider>
		</StyleSheetManager>
	);
};

const replacers: PageConfig["replacers"] = {
	[BOOLEAN_TOKEN.TRUE]: theme =>
		ReactDom.renderToString(<ReadonlyCheckbox theme={theme} checked={true} />),
	[BOOLEAN_TOKEN.FALSE]: theme =>
		ReactDom.renderToString(<ReadonlyCheckbox theme={theme} checked={true} />)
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
				const documentModelSearchService =
					new DocumentServiceFactory().getDocumentModelSearchService(documentModel);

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
