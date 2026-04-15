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
 * 1. Open-Source License – EUPL v1.2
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
 * THIS SOFTWARE IS PROVIDED “AS IS” AND WITHOUT WARRANTY OF ANY KIND,
 * WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NON-INFRINGEMENT, EXCEPT WHERE SUCH DISCLAIMERS ARE HELD TO BE
 * LEGALLY INVALID. SEE THE RESPECTIVE LICENSE TEXT FOR DETAILS.
 */

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type DefaultThemeType } from "@com.mgmtp.a12.widgets/widgets-core";
import { DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { ExpressionBuilder, type ExpressionOutput } from "@com.mgmtp.a12.expression/expression-core";
import { type Locale, type Localizer, type ValueConversion } from "@com.mgmtp.a12.utils/utils-localization";
import { DocumentModel, type FieldInstanceValue, type GroupInstance } from "@com.mgmtp.a12.kernel/kernel-md-facade";

import { createFormatter } from "./create-formatter.js";
import { createFieldValueLocalizables } from "./create-field-value-localizables.js";

export type ExpressionOutputPropsFactory = (params: {
	expression: string;
	theme: DefaultThemeType;
	documentModel: DocumentModel;
	document: object;
	localizer: Localizer;
	locale: Locale;
	conversion: ValueConversion;
}) => ExpressionOutput.Props;

export const defaultExpressionOutputPropsFactory: ExpressionOutputPropsFactory = (params) => {
	const { documentModel, document, localizer, locale, expression, conversion } = params;
	const documentService = new DocumentServiceFactory().getDocumentService();
	const documentModelSearchService = new DocumentServiceFactory().getDocumentModelSearchService(documentModel);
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
		valueGetter: (path) => documentService.getAssignedObject(document as GroupInstance, path) ?? null,
		fieldFormatter: (path) => {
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
