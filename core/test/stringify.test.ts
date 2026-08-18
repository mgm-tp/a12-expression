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
		expect(stringify(parse(`case [status]="open"{"OPEN"}`))).toBe(`case [status] = "open" { "OPEN" }`);
	});
});
