// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { type ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type DocumentModel } from "@com.mgmtp.a12.kernel/kernel-md-facade";

/** @internal */
export namespace DocumentModelKeys {
	export function createKeys(model: DocumentModel, path: ModelPath, value: string): string[] {
		const keys = ["documentModel", model.header.id, ...path.map(e => e.elementName), value];

		return keys.filter((key): key is string => key !== undefined);
	}
}
