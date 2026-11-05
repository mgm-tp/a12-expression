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

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { parse } from "../src/internal/tool/parser.js";
import { Expression, type ParsedExpression } from "../src/internal/types.js";

interface CorpusEntry {
	expression: string;
	ast: unknown;
}

/** The corpus lives with the Java parser; both suites must assert the very same file. */
const corpusPath = resolve(
	dirname(fileURLToPath(import.meta.url)),
	"../../expression-parser/src/test/resources/expression-golden-corpus.json"
);
const corpus: CorpusEntry[] = JSON.parse(readFileSync(corpusPath, "utf-8"));

function toCanonical(
	node: ParsedExpression.RootNode | ParsedExpression.ChildNode | ParsedExpression.TextNode
): unknown {
	switch (node.type) {
		case Expression.NodeType.ROOT:
			return { type: "root", children: node.children.map(toCanonical) };
		case Expression.NodeType.FIELD:
			return { type: "field", name: node.name };
		case Expression.NodeType.STRING:
			return { type: "string", content: node.content };
		case Expression.NodeType.TOKEN:
			return {
				type: "token",
				name: node.name === Expression.TokenNodeType.NEW_LINE ? "newline" : "newparagraph"
			};
		case Expression.NodeType.GROUP:
			return {
				type: "group",
				name: node.name,
				delimiter: node.delimiter ?? null,
				children: node.children.map(toCanonical)
			};
		case Expression.NodeType.CASE:
			return {
				type: "case",
				name: node.name,
				operation: node.operation === Expression.CaseOperation.EQUAL ? "equal" : "not_equal",
				content: node.content,
				children: node.children.map(toCanonical)
			};
		case Expression.NodeType.MULTILINGUAL_TEXT:
			return { type: "multilingualtext", children: node.children.map(toCanonical) };
		case Expression.NodeType.TEXT:
			return { type: "text", locale: node.locale, text: node.text };
	}
}

describe("com.mgmtp.a12.expression.expression-core.golden-corpus", () => {
	it.each(corpus)("parses $expression to the canonical AST", ({ expression, ast }) => {
		expect(toCanonical(parse(expression))).to.deep.equal(ast);
	});
});
