// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";

import { type DocumentModel, DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";

import { ConfigContext } from "../contexts/index.js";

export interface ModelData {
	documentModel: DocumentModel;
	document: object;
}

export function useModelData(): LoadResult<ModelData> {
	const { pageConfig } = React.useContext(ConfigContext);
	const [result, setResult] = React.useState<LoadResult<ModelData>>();
	React.useEffect(() => {
		if (!pageConfig?.modelPath) {
			return;
		}

		Promise.all([
			fetch(`models/${pageConfig.modelPath}.json`).then(json => json.text()),
			fetch(`models/${pageConfig.modelPath}.document.json`).then(response => response.json())
		]).then(([documentModelAsString, document]) => {
			const documentModel = new DocumentServiceFactory()
				.getDocumentModelSerializer()
				.deserialize(documentModelAsString);

			setResult({
				documentModel,
				document: new DocumentServiceFactory()
					.getDocumentService()
					.parseDates(document, documentModel)
			});
		});

		return () => setResult(undefined);
	}, [pageConfig?.modelPath]);

	return result;
}

type LoadResult<T> = T | undefined;
