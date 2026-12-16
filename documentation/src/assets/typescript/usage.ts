// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

// tag::main[]

import { type ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import {
	ExpressionBuilder,
	ExpressionInterpreter
} from "@com.mgmtp.a12.expression/expression-core";
import { DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	type DocumentModel,
	type EntityInstancePath
} from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	type FieldInstanceValue,
	type GroupInstance
} from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { type Localizer } from "@com.mgmtp.a12.utils/utils-localization";

interface ResolverParams {
	document: GroupInstance;
	documentModel: DocumentModel;
	localizer: Localizer;
	fieldFormatter(path: ModelPath, value: FieldInstanceValue | object): string;
}

export const createResolver = (resolverParams: ResolverParams) => {
	const { document, documentModel, localizer, fieldFormatter } = resolverParams;
	const valueGetter = (path: EntityInstancePath) =>
		new DocumentServiceFactory().getDocumentService().getAssignedObject(document, path) ?? null;

	return (expression: string): string =>
		ExpressionInterpreter.format({
			documentModel,
			rootPath: [],
			localizer,
			valueGetter,
			expressionTree: ExpressionBuilder.build(expression),
			fieldFormatter: path => fieldFormatter(path, valueGetter(path))
		});
};

// end::main[]
