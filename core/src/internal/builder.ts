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

import { type ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import { type FieldInstanceValue } from "@com.mgmtp.a12.kernel/kernel-md-facade";

import { ExpressionParser } from "./parser.js";
import { Expression, type ParsedExpression } from "./types.js";

/** @public */
export namespace ExpressionBuilder {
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

	export function build(input: string, context?: Context): Expression.RootNode {
		const parseResult = ExpressionParser.parse(input);

		if (!context) {
			return parseResult;
		}

		return {
			...parseResult,
			children: parseResult.children.map((child) => buildChildNode(child, context.rootPath, context.valueParser))
		};
	}

	/** @internal */
	export function buildChildNode(
		node: ParsedExpression.ChildNode,
		path: ModelPath,
		valueParser: ValueParser
	): Expression.ChildNode {
		if (node.type === Expression.NodeType.CASE) {
			const elementPath = [...path, { elementName: node.name }];
			// Context path remain the same because children of a case still remain in that same group context
			const contextPath = path;
			return {
				...node,
				content: valueParser(elementPath, node.content),
				children: node.children.map((child) => buildChildNode(child, contextPath, valueParser))
			};
		}

		if (node.type === Expression.NodeType.GROUP) {
			const contextPath = [...path, { elementName: node.name }];

			return {
				...node,
				children: node.children.map((child) => buildChildNode(child, contextPath, valueParser))
			};
		}

		return node;
	}
}
