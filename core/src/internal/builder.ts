// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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
			children: parseResult.children.map(child =>
				buildChildNode(child, context.rootPath, context.valueParser)
			)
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
				children: node.children.map(child => buildChildNode(child, contextPath, valueParser))
			};
		}

		if (node.type === Expression.NodeType.GROUP) {
			const contextPath = [...path, { elementName: node.name }];

			return {
				...node,
				children: node.children.map(child => buildChildNode(child, contextPath, valueParser))
			};
		}

		return node;
	}
}
