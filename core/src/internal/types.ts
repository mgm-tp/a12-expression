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

import { type LocalizedText } from "@com.mgmtp.a12.utils/utils-localization";
import { type FieldInstanceValue } from "@com.mgmtp.a12.kernel/kernel-md-facade";

/**
 * Expression node types
 * @public
 */
export namespace Expression {
	export enum NodeType {
		ROOT = "root",
		TOKEN = "token",
		GROUP = "group",
		CASE = "case",
		FIELD = "field",
		STRING = "string",
		TEXT = "text",
		MULTILINGUAL_TEXT = "multilingualtext"
	}

	/** Root node of the expression language parse tree. */
	export interface RootNode {
		readonly type: NodeType.ROOT;
		readonly children: ChildNode[];
	}
	export namespace RootNode {
		export function isAssignableFrom(node: unknown): node is RootNode {
			return getNodeType(node) === NodeType.ROOT;
		}
	}

	/** A child node of the expression language parse tree. */
	export type ChildNode = GroupNode | CaseNode | FieldNode | StringNode | MultilingualTextNode | TokenNode;

	/** A token node of the expression language parse tree. */
	export interface TokenNode {
		readonly type: NodeType.TOKEN;

		/** Name of the token. */
		readonly name: TokenNodeType;
	}
	export namespace TokenNode {
		export function isAssignableFrom(node: unknown): node is TokenNode {
			return getNodeType(node) === NodeType.TOKEN;
		}
	}

	export enum TokenNodeType {
		NEW_LINE = "newline",
		NEW_PARAGRAPH = "newparagraph"
	}

	/** A group node of the expression language parse tree. */
	export interface GroupNode {
		readonly type: NodeType.GROUP;

		/** Name of the group. */
		readonly name: string;
		readonly delimiter?: string;
		readonly children: ChildNode[];
	}
	export namespace GroupNode {
		export function isAssignableFrom(node: unknown): node is GroupNode {
			return getNodeType(node) === NodeType.GROUP;
		}
	}

	/**
	 * A case node of the expression language parse tree.
	 * The condition consists of {@link CaseNode.name}, {@link CaseNode.operation}, and {@link CaseNode.content}.
	 */
	export interface CaseNode {
		readonly type: NodeType.CASE;

		/** Name of the field that is used for the evaluation of the condition. */
		readonly name: string;

		/** Operation of the condition. */
		readonly operation: CaseOperation;

		/** Parsed value that is used for the evaluation of the condition. */
		readonly content: FieldInstanceValue;
		readonly children: ChildNode[];
	}
	export namespace CaseNode {
		export function isAssignableFrom(node: unknown): node is CaseNode {
			return getNodeType(node) === NodeType.CASE;
		}
	}
	export enum CaseOperation {
		EQUAL = "equal",
		NOT_EQUAL = "not_equal"
	}

	/** A field node of the expression language parse tree. */
	export interface FieldNode {
		readonly type: NodeType.FIELD;

		/** Name of the field. */
		readonly name: string;
	}
	export namespace FieldNode {
		export function isAssignableFrom(node: unknown): node is FieldNode {
			return getNodeType(node) === NodeType.FIELD;
		}
	}

	/** A multilingual text node of the expression language parse tree. */
	export interface MultilingualTextNode {
		readonly type: NodeType.MULTILINGUAL_TEXT;
		readonly children: TextNode[];
	}
	export namespace MultilingualTextNode {
		export function isAssignableFrom(node: unknown): node is MultilingualTextNode {
			return getNodeType(node) === NodeType.MULTILINGUAL_TEXT;
		}
	}

	/** A text node of the expression language parse tree. */
	export interface TextNode extends LocalizedText {
		readonly type: NodeType.TEXT;
	}
	export namespace TextNode {
		export function isAssignableFrom(node: unknown): node is TextNode {
			return getNodeType(node) === NodeType.TEXT;
		}
	}

	/** A string node of the expression language parse tree. */
	export interface StringNode {
		readonly type: NodeType.STRING;
		readonly content: string;
	}
	export namespace StringNode {
		export function isAssignableFrom(node: unknown): node is StringNode {
			return getNodeType(node) === NodeType.STRING;
		}
	}

	function getNodeType(node: unknown): string | undefined {
		if (node && typeof node === "object" && "type" in node && typeof node.type === "string") {
			return node.type;
		}

		return undefined;
	}
}

/**
 * Parsed expression node types.
 * @internal
 */
export namespace ParsedExpression {
	export interface RootNode extends Expression.RootNode {
		readonly children: ChildNode[];
	}

	export type ChildNode = TokenNode | FieldNode | StringNode | MultilingualTextNode | GroupNode | CaseNode;

	export interface GroupNode extends Expression.GroupNode {
		readonly children: ChildNode[];
	}

	export interface CaseNode extends Expression.CaseNode {
		readonly content: string;
		readonly children: ChildNode[];
	}

	export type TokenNode = Expression.TokenNode;
	export type FieldNode = Expression.FieldNode;
	export type MultilingualTextNode = Expression.MultilingualTextNode;
	export type TextNode = Expression.TextNode;
	export type StringNode = Expression.StringNode;
}
