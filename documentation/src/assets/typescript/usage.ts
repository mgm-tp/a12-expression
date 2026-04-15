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

// tag::main[]

import { type ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type Localizer } from "@com.mgmtp.a12.utils/utils-localization";
import { DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { ExpressionBuilder, ExpressionInterpreter } from "@com.mgmtp.a12.expression/expression-core";
import { type DocumentModel, type EntityInstancePath } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { type FieldInstanceValue, type GroupInstance } from "@com.mgmtp.a12.kernel/kernel-md-facade";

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
			fieldFormatter: (path) => fieldFormatter(path, valueGetter(path))
		});
};

// end::main[]
