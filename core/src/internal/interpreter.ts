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

import { marked } from "marked";
import DOMPurify from "dompurify";

import { type Localizer, localizableFromModel } from "@com.mgmtp.a12.utils/utils-localization";
import {
	type DocumentModel,
	type EntityInstancePath,
	type FieldInstanceValue
} from "@com.mgmtp.a12.kernel/kernel-md-facade";

import { type Expression } from "./types.js";
import { DocumentUtils } from "./utils/document-utils.js";
import { DocumentModelUtils } from "./utils/document-model-utils.js";

export const ExpressionInterpreter = {
	format(parameters: ExpressionInterpreter.Parameters): string {
		const result =
			parameters.expressionTree.children.length > 0
				? ExpressionInterpreter.formatNodes(parameters.expressionTree.children, parameters)
				: "";

		if (parameters.plainText) {
			return result;
		}

		const sanitizedResult = result !== null ? DOMPurify.sanitize(marked.parse(result)) : "";

		/**
		 * If noMarkup is set to true in the Options, we need to remove
		 * the wrapping p-tags and the line break at the end, that are added by marked.
		 * This is only necessary for expression labels, because these tags should not
		 * be rendered in a label.
		 */
		return parameters.noMarkup ? sanitizedResult.replace(/<\/*p>/g, "").slice(0, -1) : sanitizedResult;
	},

	/** @internal */
	formatCase(node: Expression.CaseNode, parameters: ExpressionInterpreter.Parameters): string {
		const path = [...(parameters.rootPath ? parameters.rootPath : []), { elementName: node.name, index: 1 }];
		const actualValue = parameters.valueGetter(path);
		if (actualValue === undefined || !DocumentUtils.isFieldInstanceValue(actualValue)) {
			throw new Error("Expression: Case condition does not resolve to a field.");
		}

		const caseMatched =
			(node.operation === "equal" && DocumentUtils.isValueEqual(actualValue, node.content)) ||
			(node.operation === "not_equal" && !DocumentUtils.isValueEqual(actualValue, node.content));

		if (caseMatched && node.children.length > 0) {
			return ExpressionInterpreter.formatNodes(node.children, parameters);
		} else {
			return "";
		}
	},

	/** @internal */
	formatField(node: Expression.FieldNode, parameters: ExpressionInterpreter.Parameters): string {
		const path = [...parameters.rootPath, { elementName: node.name, index: 1 }];

		const fieldText = parameters.fieldFormatter(path);
		if (!fieldText) {
			return "";
		} else if (parameters.ignoreFieldTextPatterns?.some((pattern) => pattern === fieldText)) {
			return fieldText;
		} else if (parameters.plainText) {
			return fieldText;
		} else {
			// Escape all chars expect A-Za-z0-9
			let escapedFieldText = "";
			for (let i = 0; i < fieldText.length; i++) {
				const charCode = fieldText.charCodeAt(i);
				// Note: Here should no regex be used because this can lead to a hugh performance loss http://jsperf.com/isletter
				if ("A".charCodeAt(0) <= charCode && charCode <= "Z".charCodeAt(0)) {
					escapedFieldText += fieldText.charAt(i);
				} else if ("a".charCodeAt(0) <= charCode && charCode <= "z".charCodeAt(0)) {
					escapedFieldText += fieldText.charAt(i);
				} else if ("0".charCodeAt(0) <= charCode && charCode <= "9".charCodeAt(0)) {
					escapedFieldText += fieldText.charAt(i);
				} else if ("\n".charCodeAt(0) === charCode) {
					/**
					 * The markdown specification states:
					 * "When you do want to insert a <br /> break tag using Markdown,
					 * you end a line with two or more spaces, then type return."
					 *
					 * Means: escapedFieldText += "  \n";
					 *
					 * This does not work when using multiple line breaks as string value.
					 * Therefore, we have to add a <br /> tag here.
					 */
					escapedFieldText += "<br />";
				} else {
					escapedFieldText += "&#" + charCode + ";";
				}
			}

			return escapedFieldText;
		}
	},

	/** @internal */
	formatGroup(node: Expression.GroupNode, parameters: ExpressionInterpreter.Parameters): string {
		const path = [...parameters.rootPath, { elementName: node.name, index: 1 }];
		const element = DocumentModelUtils.findByPath(parameters.documentModel, path);

		const newPath =
			element.type === "Group" && element.repeatability === 1
				? path
				: [...path.slice(0, path.length - 1), { elementName: path[path.length - 1].elementName, index: 0 }];

		const value = parameters.valueGetter(newPath);

		if (
			element.type === "Group" &&
			node.children.length > 0 &&
			((value !== undefined && value !== null) || element.repeatability === 1)
		) {
			if (element.repeatability === 1) {
				return ExpressionInterpreter.formatNodes(node.children, {
					...parameters,
					rootPath: path
				});
			} else if (DocumentUtils.isArray(value)) {
				return value
					.map((v, i) =>
						ExpressionInterpreter.formatNodes(node.children, {
							...parameters,
							rootPath: [
								...path.slice(0, path.length - 1),
								{ elementName: path[path.length - 1].elementName, index: i + 1 }
							]
						})
					)
					.join(node.delimiter ?? "");
			}
		}

		return "";
	},

	/** @internal */
	formatMultiLingualText(node: Expression.MultilingualTextNode, localizer: Localizer): string {
		return localizer(localizableFromModel(MULTILINGUAL_TEXT_KEY, node.children)) || "";
	},

	/** @internal */
	formatNodes(nodes: Expression.ChildNode[], parameters: ExpressionInterpreter.Parameters): string {
		return nodes.map((node) => ExpressionInterpreter.formatNode(node, parameters)).join("");
	},

	/** @internal */
	formatNode(node: Expression.ChildNode, parameters: ExpressionInterpreter.Parameters): string {
		switch (node.type) {
			case "token":
				return ExpressionInterpreter.formatToken(node, parameters.plainText);
			case "group":
				return ExpressionInterpreter.formatGroup(node, parameters);
			case "case":
				return ExpressionInterpreter.formatCase(node, parameters);
			case "field":
				return ExpressionInterpreter.formatField(node, parameters);
			case "multilingualtext":
				return ExpressionInterpreter.formatMultiLingualText(node, parameters.localizer);
			case "string":
				return ExpressionInterpreter.formatString(node);
			default:
				throw new Error("unknown expression type:" + JSON.stringify(node));
		}
	},

	/** @internal */
	formatString(node: Expression.StringNode): string {
		return node.content;
	},

	/** @internal */
	formatToken(node: Expression.TokenNode, plainText?: boolean): string {
		switch (node.name) {
			case "newline":
				if (plainText) {
					return "\n";
				}
				/**
				 * A line ending (not in a code span or HTML tag) that is preceded by
				 * two or more spaces and does not occur at the end of a block
				 * is parsed as a hard line break (rendered in HTML as a <br /> tag)
				 *
				 * @see https://spec.commonmark.org/0.30/#hard-line-breaks
				 */
				return "  \n";
			case "newparagraph":
				/**
				 * A sequence of non-blank lines that cannot be interpreted as other kinds of blocks forms a paragraph.
				 * The contents of the paragraph are the result of parsing the paragraph’s raw content as inlines.
				 * The paragraph’s raw content is formed by concatenating the lines and removing initial and final spaces or tabs.
				 *
				 * @see https://spec.commonmark.org/0.30/#paragraphs
				 */
				return "\n\n";
			default:
				return "";
		}
	}
};

const MULTILINGUAL_TEXT_KEY = "expression.multilingualText";

export namespace ExpressionInterpreter {
	export interface Parameters {
		/**
		 * The expression AST to evaluate should come from the ExpressionBuilder
		 */
		readonly expressionTree: Expression.RootNode;

		/**
		 * The path to the expression scope
		 */
		readonly rootPath: EntityInstancePath;

		/**
		 * The callback to format the field value
		 */
		fieldFormatter(path: EntityInstancePath): string;

		/**
		 * The callback usually used in CaseOperation
		 * to resolve the actual field value before performing the comparison
		 */
		valueGetter(path: EntityInstancePath): FieldInstanceValue | object | undefined;

		/**
		 * The list of string to be ignored html escaping
		 */
		readonly ignoreFieldTextPatterns?: string[];

		/**
		 * The corresponding Document Model
		 */
		readonly documentModel: DocumentModel;

		/**
		 * The localizer to format the MultilingualTextNode
		 */
		readonly localizer: Localizer;

		/**
		 * Whether <p> tags in the expression should be omitted or not
		 * @default false
		 */
		readonly noMarkup?: boolean;

		/**
		 * Returns the result as raw text: no HTML entity escaping, no markdown
		 * parsing, no DOMPurify sanitization. Takes precedence over `noMarkup`.
		 *
		 * SECURITY: the output is unsanitized. It MUST only be rendered into a
		 * text context that escapes on the consumer side (e.g. a React text node
		 * or a controlled input `value`), never into an HTML sink such as
		 * `dangerouslySetInnerHTML` — doing so would enable stored XSS via
		 * untrusted field values.
		 * @default false
		 */
		readonly plainText?: boolean;
	}
}
