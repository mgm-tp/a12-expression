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

import { describe, expect, it, vi } from "vitest";

import { ExpressionParser } from "../src/internal/parser.js";

describe("com.mgmtp.a12.expression.expression-core.parser", () => {
	describe("tokens", () => {
		it("parses 'newline' correctly", () => {
			expect(ExpressionParser.parse("\n\n")).to.deep.equal({
				type: "root",
				children: [{ type: "token", name: "newline" }]
			});
		});

		it("parses 'newparagraph' correctly", () => {
			expect(ExpressionParser.parse("\n\n\n")).to.deep.equal({
				type: "root",
				children: [{ type: "token", name: "newparagraph" }]
			});
		});
	});

	describe("value", () => {
		it("parses field without formatter correctly", () => {
			expect(ExpressionParser.parse("[ A-Za_z0-9 ]")).to.deep.equal({
				type: "root",
				children: [{ type: "field", name: "A-Za_z0-9" }]
			});
		});

		it("parses string correctly", () => {
			expect(ExpressionParser.parse('" test "')).to.deep.equal({
				type: "root",
				children: [{ type: "string", content: " test " }]
			});
		});

		it("parses multilingual text correctly", () => {
			expect(
				ExpressionParser.parse(
					'(de:"DE_TEST", en:"EN_TEST", en_US:"EN_US_TEST", french: "FRENCH_TEST", en_123: "EN_123_TEST")'
				)
			).to.deep.equal({
				type: "root",
				children: [
					{
						type: "multilingualtext",
						children: [
							{ type: "text", locale: "de", text: "DE_TEST" },
							{ type: "text", locale: "en", text: "EN_TEST" },
							{ type: "text", locale: "en_US", text: "EN_US_TEST" },
							{ type: "text", locale: "french", text: "FRENCH_TEST" },
							{ type: "text", locale: "en_123", text: "EN_123_TEST" }
						]
					}
				]
			});
		});

		it("throw error when parsing multilingual text with incorrect locale string", () => {
			["a", "abcdefghij", "en_x", "en_us", "en_12", "en_1234"].forEach((incorrectLocale) => {
				expect(() => ExpressionParser.parse(`(${incorrectLocale}:"TEST")`)).to.throw("Cannot deserialize locale");
			});
		});
	});

	describe("group", () => {
		it("parses single content correctly", () => {
			expect(ExpressionParser.parse("kontext(Test) { [ Testfield ] }")).to.deep.equal({
				type: "root",
				children: [{ type: "group", name: "Test", children: [{ type: "field", name: "Testfield" }] }]
			});
		});

		it("parses nested content correctly", () => {
			expect(ExpressionParser.parse("kontext(OuterGroup) { kontext(InnerGroup) { [ InnerField ] } }")).to.deep.equal({
				type: "root",
				children: [
					{
						type: "group",
						name: "OuterGroup",
						children: [
							{
								type: "group",
								name: "InnerGroup",
								children: [{ type: "field", name: "InnerField" }]
							}
						]
					}
				]
			});
		});

		it("parses multiple content correctly", () => {
			expect(ExpressionParser.parse("kontext(Test) { [ Testfield1 ] [ Testfield2 ] }")).to.deep.equal({
				type: "root",
				children: [
					{
						type: "group",
						name: "Test",
						children: [
							{ type: "field", name: "Testfield1" },
							{ type: "field", name: "Testfield2" }
						]
					}
				]
			});
		});

		describe("with delimiter", () => {
			it("parses single option correctly", () => {
				expect(ExpressionParser.parse('kontext(product, delimiter = "b") { [name] } ')).to.deep.equal({
					children: [{ children: [{ name: "name", type: "field" }], name: "product", delimiter: "b", type: "group" }],
					type: "root"
				});
			});
		});
	});

	describe("case", () => {
		it("parses single content correctly", () => {
			expect(ExpressionParser.parse('case [ Test ] = "TEST" { [ Testfield ] }')).to.deep.equal({
				type: "root",
				children: [
					{
						type: "case",
						name: "Test",
						operation: "equal",
						content: "TEST",
						children: [{ type: "field", name: "Testfield" }]
					}
				]
			});
		});

		it("parses multiple content correctly", () => {
			expect(ExpressionParser.parse('case [ Test ] = "TEST" { [ Testfield1 ] [ Testfield2 ] }')).to.deep.equal({
				type: "root",
				children: [
					{
						type: "case",
						name: "Test",
						operation: "equal",
						content: "TEST",
						children: [
							{ type: "field", name: "Testfield1" },
							{ type: "field", name: "Testfield2" }
						]
					}
				]
			});
		});
	});

	describe("case_not", () => {
		it("parses single content correctly", () => {
			expect(ExpressionParser.parse('case [ Test ] != "TEST" { [ Testfield ] }')).to.deep.equal({
				type: "root",
				children: [
					{
						type: "case",
						name: "Test",
						operation: "not_equal",
						content: "TEST",
						children: [{ type: "field", name: "Testfield" }]
					}
				]
			});
		});

		it("parses multiple content correctly", () => {
			expect(ExpressionParser.parse('case [ Test ] != "TEST" { [ Testfield1 ] [ Testfield2 ] }')).to.deep.equal({
				type: "root",
				children: [
					{
						type: "case",
						name: "Test",
						operation: "not_equal",
						content: "TEST",
						children: [
							{ type: "field", name: "Testfield1" },
							{ type: "field", name: "Testfield2" }
						]
					}
				]
			});
		});
	});

	describe("complex", () => {
		it("parses a complex expression correctly", () => {
			expect(
				ExpressionParser.parse(
					'"**" [Nachname] "**" [Vorname] "(" [Geburtsdatum] ")" \n\n ' +
						'(de:"Adressen:", en:"Adresses:")kontext(Adresse) { [Plz] [Ort] \n\n } ' +
						'(de:"Kontakt:", en:"Contact:")kontext(Kontakt) { case [Kontaktart] = "TELEFON" {[Telefonnummer]} ' +
						'case [Kontaktart] = "EMAIL" { [EmailAdresse] }}'
				)
			).to.deep.equal({
				type: "root",
				children: [
					{ type: "string", content: "**" },
					{ type: "field", name: "Nachname" },
					{ type: "string", content: "**" },
					{ type: "field", name: "Vorname" },
					{ type: "string", content: "(" },
					{ type: "field", name: "Geburtsdatum" },
					{ type: "string", content: ")" },
					{ type: "token", name: "newline" },
					{
						type: "multilingualtext",
						children: [
							{ type: "text", locale: "de", text: "Adressen:" },
							{ type: "text", locale: "en", text: "Adresses:" }
						]
					},
					{
						type: "group",
						name: "Adresse",
						children: [
							{ type: "field", name: "Plz" },
							{ type: "field", name: "Ort" },
							{ type: "token", name: "newline" }
						]
					},
					{
						type: "multilingualtext",
						children: [
							{ type: "text", locale: "de", text: "Kontakt:" },
							{ type: "text", locale: "en", text: "Contact:" }
						]
					},
					{
						type: "group",
						name: "Kontakt",
						children: [
							{
								type: "case",
								name: "Kontaktart",
								operation: "equal",
								content: "TELEFON",
								children: [{ type: "field", name: "Telefonnummer" }]
							},
							{
								type: "case",
								name: "Kontaktart",
								operation: "equal",
								content: "EMAIL",
								children: [{ type: "field", name: "EmailAdresse" }]
							}
						]
					}
				]
			});
		});
	});

	describe("error handling", () => {
		it("should not log syntax errors to console", () => {
			const consoleErrorSpy = vi.spyOn(console, "error");

			ExpressionParser.parse("k");

			expect(consoleErrorSpy).not.toHaveBeenCalled();
			consoleErrorSpy.mockRestore();
		});

		it("should report syntax errors to custom error listener", () => {
			const errors: string[] = [];

			ExpressionParser.parse("k", {
				syntaxError: (
					_recognizer: unknown,
					_offendingSymbol: unknown,
					_line: number,
					_column: number,
					message: string
				) => {
					errors.push(message);
				}
			});

			expect(errors).toMatchInlineSnapshot(`
				[
				  "extraneous input 'k' expecting {<EOF>, '[', 'kontext', '(', 'case', QUOTE_STRING, NEWPARAGRAPH, NEWLINE}",
				]
			`);
		});
	});

	describe("performance", () => {
		it("should not take too long to parse medium expression", { timeout: 300 }, () => {
			ExpressionParser.parse(
				'"**Bold Text** "\n" *Italic Text* "\n" ~~StrikeThrough~~ "\n"A bold field : **Typdef01:" kontext(A12T_PicusTypes){kontext(String){[String01]}} "** "\n" spaces " kontext(A12T_PicusTypes){kontext(String){[String01]}} " " kontext(A12T_PicusTypes){kontext(String){[String01]}}\n\nkontext(A12T_PicusTypes){\n\n"**A12T_PicusTypes:**"\n\nkontext(String) {"* String01:" [String01]\n\n"* String02:" [String02]\n\n"* String03:" [String03]\n\n"* String04:" [String04]\n}\n\nkontext(Number) {\n"* Number:" [Number01]\n\n"* Number02:" [Number02]\n\n"* Number03:" [Number03]\n\n"* Number04:" [Number04]\n\n"* Number05:" [Number05]\n\n"* Number06:" [Number06]\n\n"* Number07:" [Number07]\n\n"* Number08:" [Number08]\n\n"* Number09:" [Number09]\n\n\n"* NumberWithCent01:" [NumberWithCent01]\n\n"* NumberWithCent02:" [NumberWithCent02]\n\n"* NumberWithCent03:" [NumberWithCent03]\n\n"* Percent01:" [Percent01]\n\n"* Permille01:" [Permille01]\n}\n\nkontext(DateAndDateTime) {\n\n"* Date01:" [Date01]\n\n"* Date02:" [Date02]\n}\n\nkontext(Enumeration) {\n\n"* Enumeration01:" [Enumeration011]\n}\n\nkontext(Boolean) {\ncase [Boolean01] = "true" {\n\t"* Boolean01: true"\n}\ncase [Boolean01] = "false" {\n\t"* Boolean01: false"\n}\ncase [Boolean02] = "true" {\n\n\t"* Boolean02: true"\n}\ncase [Boolean02] = "false" {\n\n\t"* Boolean02: false"\n}\ncase [Boolean03] = "true" {\n\n\t"* Boolean03 (switch): true"\n}\ncase [Boolean03] = "false" {\n\n\t"* Boolean03 (switch): false"\n}\ncase [Boolean04] = "true" {\n\n\t"* Boolean04 (switch-with-values): true"\n}\ncase [Boolean04] = "false" {\n\n\t"* Boolean04 (switch-with-values): false"\n}\n}\n\nkontext(Confirm) {\ncase [Confirm01] = "true" {\n\n\t"* Confirm01: true"\n}\ncase [Confirm01] = "" {\n\n\t"* Confirm01: null"\n}\ncase [Confirm02] = "true" {\n\n\t"* Confirm02: true"\n}\ncase [Confirm02] = "" {\n\n\t"* Confirm02: null"\n}\n}\n\n    kontext(Typdef){\n\n        "**Typedef:**"\n\n        "* Typedef02:" [Typdef02]\n    }\n}'
			);
		});
	});
});
