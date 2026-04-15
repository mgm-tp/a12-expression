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
			fetch(`models/${pageConfig.modelPath}.json`).then((json) => json.text()),
			fetch(`models/${pageConfig.modelPath}.document.json`).then((response) => response.json())
		]).then(([documentModelAsString, document]) => {
			const documentModel = new DocumentServiceFactory()
				.getDocumentModelSerializer()
				.deserialize(documentModelAsString);

			setResult({
				documentModel,
				document: new DocumentServiceFactory().getDocumentService().parseDates(document, documentModel)
			});
		});

		return () => setResult(undefined);
	}, [pageConfig?.modelPath]);

	return result;
}

type LoadResult<T> = T | undefined;
