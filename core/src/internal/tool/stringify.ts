// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { Expression, type ParsedExpression } from "../types.js";

/** Re-quote a raw string value: wrap in double quotes; content is kept verbatim. */
function quote(content: string): string {
	return `"${content}"`;
}

function stringifyNode(node: ParsedExpression.ChildNode): string {
	switch (node.type) {
		case Expression.NodeType.FIELD:
			return `[${node.name}]`;
		case Expression.NodeType.STRING:
			return quote(node.content);
		case Expression.NodeType.TOKEN:
			// NEWLINE = one blank line; NEWPARAGRAPH = two blank lines (per Expression.g4).
			return node.name === Expression.TokenNodeType.NEW_PARAGRAPH ? "\n\n\n" : "\n\n";
		case Expression.NodeType.MULTILINGUAL_TEXT:
			return `(${node.children.map(text => `${text.locale}:${quote(text.text)}`).join(", ")})`;
		case Expression.NodeType.GROUP: {
			const delimiter = node.delimiter !== undefined ? `, delimiter=${quote(node.delimiter)}` : "";
			return `kontext(${node.name}${delimiter}){ ${stringifyChildren(node.children)} }`;
		}
		case Expression.NodeType.CASE: {
			const op = node.operation === Expression.CaseOperation.NOT_EQUAL ? "!=" : "=";
			return `case [${node.name}] ${op} ${quote(node.content)} { ${stringifyChildren(node.children)} }`;
		}
		default:
			// Exhaustiveness guard — every ParsedExpression.ChildNode kind is handled above.
			throw new Error(`Unknown expression node type: ${JSON.stringify(node)}`);
	}
}

/** Join sibling nodes. Tokens already carry their own blank-line separators. */
function stringifyChildren(children: ParsedExpression.ChildNode[]): string {
	let out = "";
	for (let i = 0; i < children.length; i++) {
		const piece = stringifyNode(children[i]);
		if (i > 0 && !piece.startsWith("\n") && !out.endsWith("\n")) {
			out += " ";
		}
		out += piece;
	}
	return out;
}

/**
 * Serialize a parsed expression AST back to its DSL string form (per Expression.g4).
 *
 * Round-trip-stable, not byte-exact: `ExpressionParser.parse(stringify(ast))` deep-equals
 * `ast`, but incidental whitespace/layout from the original source is not reproduced (the
 * AST carries no source spans).
 */
export function stringify(root: ParsedExpression.RootNode): string {
	return stringifyChildren(root.children);
}
