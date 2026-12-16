// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { DocumentModel, type FieldInstanceValue } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	type ValueConversion,
	type ValueConversionConfig
} from "@com.mgmtp.a12.utils/utils-localization";

import { createDocumentModelService } from "./document-model-service.js";

/** @internal */
export function createFormatter(documentModel: DocumentModel, conversion: ValueConversion) {
	const documentModelService = createDocumentModelService(documentModel);

	const getConversionConfig = (path: ModelPath): ValueConversionConfig => {
		const field = documentModelService.getByPath(path);
		if (field.type !== "Field") {
			throw new Error("Can not compute value conversion config for non-field model elements");
		}

		return {
			...DocumentModel.extractConversionConfig(
				field.fieldType,
				documentModel.content.modelConfig.timeZone,
				documentModel.content.modelInfo.baseYear
			),
			modelId: documentModel.header.id,
			modelPath: path
		};
	};

	return (path: ModelPath, value: FieldInstanceValue) => {
		const field = documentModelService.getByPath(path);

		if (field.type === "Field") {
			const fieldType = field.fieldType.type;

			if (["BooleanType", "ConfirmType", "EnumerationType"].includes(fieldType)) {
				throw new Error(
					`The element ${ModelPath.toString(path)} should be formatted by a localizer`
				);
			}

			return conversion.formatValue(value, getConversionConfig(path)) ?? "";
		}

		throw new Error(
			`The element ${ModelPath.toString(path)} is not a valid element to be formatted!`
		);
	};
}
