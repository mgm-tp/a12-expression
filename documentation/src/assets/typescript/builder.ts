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
 * 1. Open-Source License - EUPL v1.2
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
 * THIS SOFTWARE IS PROVIDED "AS IS" AND WITHOUT WARRANTY OF ANY KIND,
 * WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NON-INFRINGEMENT, EXCEPT WHERE SUCH DISCLAIMERS ARE HELD TO BE
 * LEGALLY INVALID. SEE THE RESPECTIVE LICENSE TEXT FOR DETAILS.
 */

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

// tag::main[]
import { type ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type Expression } from "@com.mgmtp.a12.expression/expression-core";
import { type FieldInstanceValue } from "@com.mgmtp.a12.kernel/kernel-md-facade";

export namespace ExpressionBuilder {
	export function build(expression: string, context?: Context): Expression.RootNode {}

	export interface Context {
		/**
		 * The function is used to parse the right-hand-side operand
		 * of the CaseOperation comparison.
		 */
		valueParser: ValueParser;
		/**
		 * The path to the scope of the expression.
		 *
		 * @example
		 * In the context of DomainPerson above, instead of:
		 * `kontext (PersonalInfo) {kontext (Address) { [Country] } }`
		 * One can write: `kontext (Address) { [Country] }`
		 * and specify rootPath = [{elementName: "PersonalInfo"}]
		 *
		 */
		rootPath: ModelPath;
	}

	export type ValueParser = (path: ModelPath, uiValue: string) => FieldInstanceValue;
}

// end::main[]
