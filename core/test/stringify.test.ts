// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { describe, expect, it } from "vitest";

import { ExpressionParser } from "../src/internal/parser.js";
import { stringify } from "../src/internal/tool/stringify.js";

/** parse without an error listener — returns the ParsedExpression.RootNode directly. */
function parse(input: string) {
	return ExpressionParser.parse(input);
}

describe("com.mgmtp.a12.expression.expression-core.stringify", () => {
	const cases: ReadonlyArray<{ name: string; dsl: string }> = [
		{ name: "field", dsl: `[firstName]` },
		{ name: "string literal", dsl: `"hello world"` },
		{ name: "string with embedded quote", dsl: `"say \\"hi\\""` },
		{ name: "field + string", dsl: `[lastName] ", "` },
		{ name: "group", dsl: `kontext(person){ [firstName] }` },
		{ name: "group with delimiter", dsl: `kontext(items, delimiter=", "){ [name] }` },
		{ name: "case equal", dsl: `case [status] = "open" { "OPEN" }` },
		{ name: "case not-equal", dsl: `case [status] != "open" { "CLOSED" }` },
		{
			name: "nested group + case",
			dsl: `kontext(person){ case [nationality] = "French" { "M/Mme" } ". " [lastName] }`
		},
		{ name: "multilingual", dsl: `(de:"Hallo", en:"Hi")` },
		{ name: "newline token", dsl: `"a"\n\n"b"` },
		{ name: "newparagraph token", dsl: `"a"\n\n\n"b"` }
	];

	for (const { name, dsl } of cases) {
		it(`round-trips ${name}`, () => {
			const ast = parse(dsl);
			expect(parse(stringify(ast))).toEqual(ast);
		});
	}

	it("emits canonical formatting for a field", () => {
		expect(stringify(parse(`[firstName]`))).toBe(`[firstName]`);
	});

	it("emits canonical formatting for a case", () => {
		expect(stringify(parse(`case [status]="open"{"OPEN"}`))).toBe(
			`case [status] = "open" { "OPEN" }`
		);
	});
});
