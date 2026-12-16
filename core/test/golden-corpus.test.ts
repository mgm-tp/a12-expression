// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
