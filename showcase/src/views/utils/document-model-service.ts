// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { type ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { DocumentModel } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { type ValueConversionConfig } from "@com.mgmtp.a12.utils/utils-localization";

/** @internal */
export interface DocumentModelService {
	getByPath(path: ModelPath): DocumentModel.Element;
	getPathById(id: string): ModelPath;
	getConversionConfig(path: ModelPath): ValueConversionConfig;
}

/** @internal */
export function createDocumentModelService(documentModel: DocumentModel): DocumentModelService {
	const documentModelSearchService = new DocumentServiceFactory().getDocumentModelSearchService(
		documentModel
	);

	const getPathById = (id: string): ModelPath => {
		const path = documentModelSearchService.getPathById(id);
		if (!path) {
			throw new Error(`Can not find the element with id: "${id}"`);
		}

		return path;
	};

	const getByPath = (path: ModelPath): DocumentModel.Element => {
		const element = documentModelSearchService.getByPath(path);
		if (!element) {
			throw new Error(`Can not find the element with path: "${JSON.stringify(path)}"`);
		}

		return element;
	};

	const getConversionConfig = (path: ModelPath): ValueConversionConfig => {
		const field = getByPath(path);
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

	return { getByPath, getPathById, getConversionConfig };
}
