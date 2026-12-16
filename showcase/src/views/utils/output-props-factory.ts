// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import {
	ExpressionBuilder,
	type ExpressionOutput
} from "@com.mgmtp.a12.expression/expression-core";
import { DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	DocumentModel,
	type FieldInstanceValue,
	type GroupInstance
} from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	type Locale,
	type Localizer,
	type ValueConversion
} from "@com.mgmtp.a12.utils/utils-localization";
import { type BaseThemeConfig } from "@com.mgmtp.a12.widgets/widgets-core";

import { createFieldValueLocalizables } from "./create-field-value-localizables.js";
import { createFormatter } from "./create-formatter.js";

export type ExpressionOutputPropsFactory = (params: {
	expression: string;
	theme: BaseThemeConfig;
	documentModel: DocumentModel;
	document: object;
	localizer: Localizer;
	locale: Locale;
	conversion: ValueConversion;
}) => ExpressionOutput.Props;

export const defaultExpressionOutputPropsFactory: ExpressionOutputPropsFactory = params => {
	const { documentModel, document, localizer, locale, expression, conversion } = params;
	const documentService = new DocumentServiceFactory().getDocumentService();
	const documentModelSearchService = new DocumentServiceFactory().getDocumentModelSearchService(
		documentModel
	);
	const formatValue = createFormatter(documentModel, conversion);

	const valueParser: ExpressionBuilder.ValueParser = (path, uiValue) => {
		const field = documentModelSearchService.getByPath(path);
		if (field?.type !== "Field") {
			console.error(field);
			throw new Error(`Must be a field ${JSON.stringify(path)}`);
		}
		const config = DocumentModel.extractConversionConfig(field.fieldType);
		const parsedValue = conversion.parseValue(uiValue, config);
		if (parsedValue.parseError) {
			throw new Error("Can not parse string: " + uiValue);
		}

		return parsedValue.value as FieldInstanceValue;
	};
	return {
		locale,
		documentModel,
		rootPath: [],
		localizer,
		expressionTree: ExpressionBuilder.build(expression, { rootPath: [], valueParser }),
		valueGetter: path => documentService.getAssignedObject(document as GroupInstance, path) ?? null,
		fieldFormatter: path => {
			const field = documentModelSearchService.getByPath(path);
			if (field?.type !== "Field") {
				throw new Error("Invalid field path: " + ModelPath.toString(path));
			}

			const value = documentService.getAssignedObject(document as GroupInstance, path) ?? null;

			if (["BooleanType", "ConfirmType", "EnumerationType"].includes(field.fieldType.type)) {
				return localizer(...createFieldValueLocalizables(value, path, documentModel)) || "";
			}

			return formatValue(path, value as FieldInstanceValue);
		}
	};
};
