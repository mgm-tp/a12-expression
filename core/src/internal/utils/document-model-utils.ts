// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type DocumentModel, DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";

/** @internal */
export namespace DocumentModelUtils {
	export function findByPath(documentModel: DocumentModel, path: ModelPath): DocumentModel.Element {
		if (path.length === 0) {
			return documentModel.content.modelRoot;
		}

		const element = new DocumentServiceFactory()
			.getDocumentModelSearchService(documentModel)
			.getByPath(path);

		if (element === undefined) {
			throw new Error(`Invalid path: ${ModelPath.toString(path)}`);
		}

		return element;
	}
}
