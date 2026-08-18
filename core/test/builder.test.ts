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

import * as Sinon from "sinon";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { Expression } from "../src/index.js";
import { ExpressionParser } from "../src/internal/parser.js";
import { ExpressionBuilder } from "../src/internal/builder.js";

describe("com.mgmtp.a12.expression.expression-core.builder", () => {
	describe("build", () => {
		let parseFnSpy: Sinon.SinonSpy;
		let buildChildNodeSpy: Sinon.SinonSpy;
		beforeEach(() => {
			buildChildNodeSpy = Sinon.spy(ExpressionBuilder, "buildChildNode");
			parseFnSpy = Sinon.spy(ExpressionParser, "parse");
		});
		afterEach(() => {
			Sinon.restore();
		});

		it("should call parse function", () => {
			ExpressionBuilder.build("kontext(Person) { [ FirstName ] } ");
			expect(parseFnSpy.callCount).to.equal(1);
		});

		describe("when not given context parameter", () => {
			it("return parsed result without calling buildChildNode", () => {
				const parsedResult = ExpressionParser.parse("kontext(Person) { [ FirstName ] } ");
				const result = ExpressionBuilder.build("kontext(Person) { [ FirstName ] } ");
				expect(parsedResult).to.deep.equal(result);
				expect(buildChildNodeSpy.callCount).to.equal(0);
			});
		});

		describe("when given context parameter", () => {
			it("should call buildChildNode with each child node", () => {
				expect(
					ExpressionBuilder.build(`case [ Gender ] = "MALE" { "men" }`, {
						rootPath: [],
						valueParser: () => "male"
					})
				).to.deep.equal({
					children: [
						{
							children: [{ content: "men", type: "string" }],
							content: "male",
							name: "Gender",
							operation: "equal",
							type: "case"
						}
					],
					type: "root"
				});
			});
		});
	});

	describe("buildChildNode", () => {
		describe("when given a case node", () => {
			it("should call valueParser with its content", () => {
				const valueParserSpy = Sinon.stub().onFirstCall().returns("MALE");
				const result = ExpressionBuilder.buildChildNode(
					{
						children: [{ content: "men", type: Expression.NodeType.STRING }],
						content: "male",
						name: "Gender",
						operation: Expression.CaseOperation.EQUAL,
						type: Expression.NodeType.CASE
					},
					[],
					valueParserSpy
				);

				expect(result).to.deep.equal({
					children: [{ content: "men", type: "string" }],
					content: "MALE",
					name: "Gender",
					operation: "equal",
					type: "case"
				});
				Sinon.assert.calledOnceWithExactly(valueParserSpy, [{ elementName: "Gender" }], "male");
			});

			it("should call valueParser for recursively for nested case", () => {
				const valueParserSpy = Sinon.stub().onFirstCall().returns("MALE");
				ExpressionBuilder.buildChildNode(
					{
						content: "male",
						name: "Gender",
						operation: Expression.CaseOperation.EQUAL,
						type: Expression.NodeType.CASE,
						children: [
							{
								type: Expression.NodeType.GROUP,
								name: "Person",
								children: [
									{
										children: [{ content: "foreigner", type: Expression.NodeType.STRING }],
										content: "America",
										name: "Address",
										operation: Expression.CaseOperation.NOT_EQUAL,
										type: Expression.NodeType.CASE
									}
								]
							}
						]
					},
					[],
					valueParserSpy
				);

				Sinon.assert.calledTwice(valueParserSpy);
			});
		});

		describe("when given a group node", () => {
			it("should call valueParser with its children recursively", () => {
				const valueParserSpy = Sinon.stub().onFirstCall().returns("MALE").onSecondCall().returns("America");
				const result = ExpressionBuilder.buildChildNode(
					{
						type: Expression.NodeType.GROUP,
						name: "Person",
						children: [
							{ type: Expression.NodeType.FIELD, name: "FirstName" },
							{
								children: [{ content: "men", type: Expression.NodeType.STRING }],
								content: "male",
								name: "Gender",
								operation: Expression.CaseOperation.EQUAL,
								type: Expression.NodeType.CASE
							},
							{
								children: [{ content: "foreigner", type: Expression.NodeType.STRING }],
								content: "USA",
								name: "Address",
								operation: Expression.CaseOperation.NOT_EQUAL,
								type: Expression.NodeType.CASE
							}
						]
					},
					[],
					valueParserSpy
				);

				expect(result).to.deep.equal({
					children: [
						{ name: "FirstName", type: "field" },
						{
							children: [{ content: "men", type: "string" }],
							content: "MALE",
							name: "Gender",
							operation: "equal",
							type: "case"
						},
						{
							children: [{ content: "foreigner", type: "string" }],
							content: "America",
							name: "Address",
							operation: "not_equal",
							type: "case"
						}
					],
					name: "Person",
					type: "group"
				});
				Sinon.assert.calledTwice(valueParserSpy);
				expect(valueParserSpy.firstCall.args).to.deep.equal([
					[{ elementName: "Person" }, { elementName: "Gender" }],
					"male"
				]);
				expect(valueParserSpy.secondCall.args).to.deep.equal([
					[{ elementName: "Person" }, { elementName: "Address" }],
					"USA"
				]);
			});
		});
	});
});
