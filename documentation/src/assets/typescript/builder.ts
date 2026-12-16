// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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
