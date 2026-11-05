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
import * as TypeMoq from "typemoq";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { type DocumentModel } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	Locale,
	type Localizer,
	type PartialLocale,
	defaultLocalizerFactory
} from "@com.mgmtp.a12.utils/utils-localization";

import { Expression, type ExpressionOutput } from "../src/index.js";
import { DocumentModelHelpers } from "./utils/document-model-utils.js";
import { ExpressionInterpreter as Interpreter } from "../src/internal/interpreter.js";

const { Field, Group, DocumentModelContent } = DocumentModelHelpers;

describe("com.mgmtp.a12.expression.expression-core.interpreter", () => {
	describe("Expression Interpreter", () => {
		describe(Interpreter.formatToken.name, () => {
			it("will return a new line character if a node with name `newline` is passed", () => {
				expect(
					Interpreter.formatToken({ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_LINE })
				).toEqual(
					/**
					 * Extra two preceding spaces in comparison to Form Engine's implementation
					 */
					"  \n"
				);
			});

			it("will return two new line character if a node with name `newparagraph` is passed", () => {
				expect(
					Interpreter.formatToken({ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_PARAGRAPH })
				).toEqual("\n\n");
			});
		});

		describe(Interpreter.formatString.name, () => {
			it("returns the content of the node", () => {
				expect(
					Interpreter.formatString({
						type: Expression.NodeType.STRING,
						content: "**Some** [string]"
					})
				).toEqual("**Some** [string]");
			});
		});

		describe(Interpreter.formatNode.name, () => {
			const sandbox = Sinon.createSandbox();

			let interpreterStub: Sinon.SinonStubbedInstance<typeof Interpreter>;
			beforeAll(() => {
				interpreterStub = sandbox.stub(Interpreter);
				interpreterStub.formatNode.restore();
			});
			beforeEach(() => {
				sandbox.reset();
			});
			afterAll(() => {
				sandbox.restore();
			});

			it("will return the return value of `formatToken` directly if a token node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatToken.returns("RETURN");

				expect(
					Interpreter.formatNode(
						{ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_LINE },
						parametersMock.object
					)
				).toEqual("RETURN");
			});

			it("will call `formatToken` and no other method from `Interpreter` if a token node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() => {
					Interpreter.formatNode(
						{ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_LINE },
						parametersMock.object
					);
				}).not.toThrow();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();

				expect(interpreterStub.formatToken.calledOnce).toBeTruthy();
				expect(interpreterStub.formatToken.args[0][0]).toStrictEqual({
					type: Expression.NodeType.TOKEN,
					name: Expression.TokenNodeType.NEW_LINE
				});
			});

			it("will return the return value of `formatString` directly if a string node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatString.returns("RETURN");

				expect(
					Interpreter.formatNode({ type: Expression.NodeType.STRING, content: "any" }, parametersMock.object),
					"RETURN"
				);
			});

			it("will call `formatString` and no other method from `Interpreter` if a string node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() =>
					Interpreter.formatNode({ type: Expression.NodeType.STRING, content: "any" }, parametersMock.object)
				).not.throw();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatString.calledOnce).toBeTruthy();
				expect(
					interpreterStub.formatString.calledWithExactly({
						type: Expression.NodeType.STRING,
						content: "any"
					})
				).toBeTruthy();
			});

			it("will return the return value of `formatMultiLingualText` directly if a multilingualtext node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatMultiLingualText.returns("RETURN");

				expect(
					Interpreter.formatNode({ type: Expression.NodeType.MULTILINGUAL_TEXT, children: [] }, parametersMock.object)
				).toEqual("RETURN");
			});

			it("will call `formatMultiLingualText` and no other method from `Interpreter` if a multilingualtext node is passed", () => {
				const localizerMock = TypeMoq.Mock.ofType<Localizer>();
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock.setup((x) => x.localizer).returns(() => localizerMock.object);

				expect(() => {
					Interpreter.formatNode({ type: Expression.NodeType.MULTILINGUAL_TEXT, children: [] }, parametersMock.object);
				}).not.toThrow();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatMultiLingualText.calledOnce).toBeTruthy();
				expect(
					interpreterStub.formatMultiLingualText.calledWithExactly(
						{ type: Expression.NodeType.MULTILINGUAL_TEXT, children: [] },
						localizerMock.object
					)
				).toBeTruthy();
			});

			it("will return the return value of `formatGroup` directly if a group node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatGroup.returns("RETURN");

				expect(
					Interpreter.formatNode({ type: Expression.NodeType.GROUP, name: "any", children: [] }, parametersMock.object)
				).toEqual("RETURN");
			});

			it("will call `formatGroup` and no other method from `Interpreter` if a group node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() => {
					Interpreter.formatNode({ type: Expression.NodeType.GROUP, name: "any", children: [] }, parametersMock.object);
				}).not.toThrow();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatGroup.calledOnce).toBeTruthy();
				expect(
					interpreterStub.formatGroup.calledWithExactly(
						{ type: Expression.NodeType.GROUP, name: "any", children: [] },
						parametersMock.object
					)
				).toBeTruthy();
			});

			it("will return the return value of `formatField` directly if a field node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatField.returns("RETURN");

				expect(
					Interpreter.formatNode({ type: Expression.NodeType.FIELD, name: "any" }, parametersMock.object),
					"RETURN"
				);
			});

			it("will call `formatField` and no other method from `Interpreter` if a field node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() => {
					Interpreter.formatNode({ type: Expression.NodeType.FIELD, name: "any" }, parametersMock.object);
				}).not.toThrow();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatField.calledOnce).toBeTruthy();
				expect(
					interpreterStub.formatField.calledWithExactly(
						{ type: Expression.NodeType.FIELD, name: "any" },
						parametersMock.object
					)
				).toBeTruthy();
			});

			it("will return the return value of `formatCase` directly if a case node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatCase.returns("RETURN");

				expect(
					Interpreter.formatNode(
						{
							type: Expression.NodeType.CASE,
							name: "anyName",
							operation: Expression.CaseOperation.EQUAL,
							content: "anyContent",
							children: []
						},
						parametersMock.object
					),
					"RETURN"
				);
			});

			it("will call `formatCase` and no other method from `Interpreter` if a case node is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() => {
					Interpreter.formatNode(
						{
							type: Expression.NodeType.CASE,
							name: "anyName",
							operation: Expression.CaseOperation.EQUAL,
							content: "anyContent",
							children: []
						},
						parametersMock.object
					);
				}).not.toThrow();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatCase.calledOnce).toBeTruthy();
				expect(
					interpreterStub.formatCase.calledOnceWithExactly(
						{
							type: Expression.NodeType.CASE,
							name: "anyName",
							operation: Expression.CaseOperation.EQUAL,
							content: "anyContent",
							children: []
						},
						parametersMock.object
					)
				).toBeTruthy();
			});

			it("will throw if some other node than token, group, case, field, multilingualtext, and string is passed", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() => {
					Interpreter.formatNode({ type: "any" } as any, parametersMock.object);
				}).toThrow();
			});
		});

		describe("formatNodes", () => {
			const sandbox = Sinon.createSandbox();

			let interpreterStub: Sinon.SinonStubbedInstance<typeof Interpreter>;
			beforeAll(() => {
				interpreterStub = sandbox.stub(Interpreter);
				interpreterStub.formatNodes.restore();
			});
			beforeEach(() => {
				sandbox.reset();
			});
			afterAll(() => {
				sandbox.restore();
			});

			it("returns the concatenation of the return values of `formatNode`", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				interpreterStub.formatNode
					.withArgs({ type: Expression.NodeType.STRING, content: "any1" }, Sinon.match.any)
					.returns("RETURN1");
				interpreterStub.formatNode
					.withArgs({ type: Expression.NodeType.STRING, content: "any2" }, Sinon.match.any)
					.returns("RETURN2");
				interpreterStub.formatNode
					.withArgs({ type: Expression.NodeType.STRING, content: "any3" }, Sinon.match.any)
					.returns("RETURN3");

				expect(
					Interpreter.formatNodes(
						[
							{ type: Expression.NodeType.STRING, content: "any1" },
							{ type: Expression.NodeType.STRING, content: "any2" },
							{ type: Expression.NodeType.STRING, content: "any3" }
						],
						parametersMock.object
					),
					"RETURN1RETURN2RETURN3"
				);
			});

			it("calls `formatNode` once for every passed child node", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				expect(() => {
					Interpreter.formatNodes(
						[
							{ type: Expression.NodeType.STRING, content: "any1" },
							{ type: Expression.NodeType.STRING, content: "any2" },
							{ type: Expression.NodeType.STRING, content: "any3" }
						],
						parametersMock.object
					);
				}).not.toThrow();

				expect(interpreterStub.format.notCalled).toBeTruthy();
				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatNode.calledThrice).toBeTruthy();
				expect(interpreterStub.formatNode.args[0][0]).toStrictEqual({
					type: Expression.NodeType.STRING,
					content: "any1"
				});
				expect(interpreterStub.formatNode.args[0][1]).toEqual(parametersMock.object);
				expect(interpreterStub.formatNode.args[1][0]).toStrictEqual({
					type: Expression.NodeType.STRING,
					content: "any2"
				});
				expect(interpreterStub.formatNode.args[1][1]).toEqual(parametersMock.object);
				expect(interpreterStub.formatNode.args[2][0]).toStrictEqual({
					type: Expression.NodeType.STRING,
					content: "any3"
				});
				expect(interpreterStub.formatNode.args[2][1]).toEqual(parametersMock.object);
			});
		});

		describe("formatMultiLingualText", () => {
			const enUSLocale: Locale = { language: "en", country: "US" };
			const enLocale: PartialLocale = { language: "en" };

			const localizer = defaultLocalizerFactory({ locale: enUSLocale });

			it("will return an empty string if no text node with the same name as the provided language is passed", () => {
				expect(
					Interpreter.formatMultiLingualText({ type: Expression.NodeType.MULTILINGUAL_TEXT, children: [] }, localizer),
					""
				);
			});

			it("returns the content of the passed text node that has the same name as the provided language", () => {
				expect(
					Interpreter.formatMultiLingualText(
						{
							type: Expression.NodeType.MULTILINGUAL_TEXT,
							children: [
								{ type: Expression.NodeType.TEXT, locale: Locale.toString(enLocale), text: "Some text en" },
								{ type: Expression.NodeType.TEXT, locale: Locale.toString(enUSLocale), text: "Some text en_US" }
							]
						},
						localizer
					),
					"Some text en_US"
				);
			});

			it("returns the content of the passed text node that whose language is the fallback language", () => {
				expect(
					Interpreter.formatMultiLingualText(
						{
							type: Expression.NodeType.MULTILINGUAL_TEXT,
							children: [{ type: Expression.NodeType.TEXT, locale: Locale.toString(enLocale), text: "Some text en" }]
						},
						localizer
					),
					"Some text en"
				);
			});
		});

		describe("formatGroup", () => {
			const sandbox = Sinon.createSandbox();

			let interpreterStub: Sinon.SinonStubbedInstance<typeof Interpreter>;
			beforeAll(() => {
				interpreterStub = sandbox.stub(Interpreter);
				interpreterStub.formatGroup.restore();
			});
			beforeEach(() => {
				sandbox.reset();
			});
			afterAll(() => {
				sandbox.restore();
			});

			it("will return an empty string if the resolved element of the document model is not a group", () => {
				const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
				documentModelMock
					.setup((x) => x.content)
					.returns(() =>
						DocumentModelContent({
							name: Expression.NodeType.ROOT,
							elements: [Field()]
						})
					);

				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock.setup((x) => x.rootPath).returns(() => []);
				parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

				expect(
					Interpreter.formatGroup(
						{
							type: Expression.NodeType.GROUP,
							name: "anyField",
							children: [
								{ type: Expression.NodeType.STRING, content: "any1" },
								{ type: Expression.NodeType.STRING, content: "any2" }
							]
						},
						parametersMock.object
					),
					""
				);
			});

			it("will return an empty string if the `children` are empty", () => {
				const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
				documentModelMock
					.setup((x) => x.content)
					.returns(() =>
						DocumentModelContent({
							name: Expression.NodeType.ROOT,
							elements: [Group()]
						})
					);

				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock.setup((x) => x.rootPath).returns(() => []);
				parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

				expect(
					Interpreter.formatGroup(
						{
							type: Expression.NodeType.GROUP,
							name: "anyGroup",
							children: []
						},
						parametersMock.object
					),
					""
				);
			});

			describe("if the group is not repeatable", () => {
				it("will return the return value of `formatNodes` directly", () => {
					interpreterStub.formatNodes.returns("RETURN");

					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group()]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						),
						"RETURN"
					);
				});

				it("calls `formatNodes` with the `children`", () => {
					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group()]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(() => {
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						);
					}).not.toThrow();

					expect(interpreterStub.format.notCalled).toBeTruthy();
					expect(interpreterStub.formatCase.notCalled).toBeTruthy();
					expect(interpreterStub.formatField.notCalled).toBeTruthy();
					expect(interpreterStub.formatNode.notCalled).toBeTruthy();
					expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
					expect(interpreterStub.formatString.notCalled).toBeTruthy();
					expect(interpreterStub.formatToken.notCalled).toBeTruthy();

					expect(interpreterStub.formatNodes.calledOnce).toBeTruthy();
					expect(interpreterStub.formatNodes.args[0][0]).toStrictEqual([
						{ type: Expression.NodeType.STRING, content: "any1" },
						{ type: Expression.NodeType.STRING, content: "any2" }
					]);
					expect(interpreterStub.formatNodes.args[0][1].rootPath).toStrictEqual([
						{ elementName: "anyGroup", index: 1 }
					]);
				});
			});

			describe("if the group is repeatable", () => {
				it("will return an empty string if the `getValue` returns `undefined` or `null`", () => {
					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group({ repeatability: 2 })]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => null);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						),
						""
					);
				});

				it("returns the concatenation of the return values of `formatNodes`", () => {
					interpreterStub.formatNodes.returns("RETURN");

					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group({ repeatability: 3 })]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => [{}, {}, {}]);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						),
						"RETURNRETURNRETURN"
					);
				});

				it("returns the concatenation of the return values of `formatNodes` using defined 'delimiter' option", () => {
					interpreterStub.formatNodes.returns("RETURN");

					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group({ repeatability: 3 })]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => [{}, {}, {}]);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								delimiter: "_",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						),
						"RETURN_RETURN_RETURN"
					);
				});

				it("returns the concatenation of the return values of `formatNodes` without delimiter if the option is not specified", () => {
					interpreterStub.formatNodes.returns("RETURN");

					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group({ repeatability: 3 })]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => [{}, {}, {}]);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								delimiter: "",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						),
						"RETURNRETURNRETURN"
					);
				});

				it("calls `formatNodes` once for every group instance with the `children`", () => {
					const documentModelMock = TypeMoq.Mock.ofType<DocumentModel>();
					documentModelMock
						.setup((x) => x.content)
						.returns(() =>
							DocumentModelContent({
								name: Expression.NodeType.ROOT,
								elements: [Group({ repeatability: 3 })]
							})
						);

					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock
						.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
						.returns(() => [{ value: 1 }, { value: 2 }, { value: 3 }]);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					parametersMock.setup((x) => x.documentModel).returns(() => documentModelMock.object);

					expect(() => {
						Interpreter.formatGroup(
							{
								type: Expression.NodeType.GROUP,
								name: "anyGroup",
								children: [
									{ type: Expression.NodeType.STRING, content: "any1" },
									{ type: Expression.NodeType.STRING, content: "any2" }
								]
							},
							parametersMock.object
						);
					}).not.toThrow();

					expect(interpreterStub.format.notCalled).toBeTruthy();
					expect(interpreterStub.formatCase.notCalled).toBeTruthy();
					expect(interpreterStub.formatField.notCalled).toBeTruthy();
					expect(interpreterStub.formatNode.notCalled).toBeTruthy();
					expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
					expect(interpreterStub.formatString.notCalled).toBeTruthy();
					expect(interpreterStub.formatToken.notCalled).toBeTruthy();

					expect(interpreterStub.formatNodes.calledThrice).toBeTruthy();
					expect(interpreterStub.formatNodes.args[0][0]).toStrictEqual([
						{ type: Expression.NodeType.STRING, content: "any1" },
						{ type: Expression.NodeType.STRING, content: "any2" }
					]);
					expect(interpreterStub.formatNodes.args[0][1].rootPath).toStrictEqual([
						{ elementName: "anyGroup", index: 1 }
					]);
					expect(interpreterStub.formatNodes.args[1][0]).toStrictEqual([
						{ type: Expression.NodeType.STRING, content: "any1" },
						{ type: Expression.NodeType.STRING, content: "any2" }
					]);
					expect(interpreterStub.formatNodes.args[1][1].rootPath).toStrictEqual([
						{ elementName: "anyGroup", index: 2 }
					]);

					expect(interpreterStub.formatNodes.args[2][0]).toStrictEqual([
						{ type: Expression.NodeType.STRING, content: "any1" },
						{ type: Expression.NodeType.STRING, content: "any2" }
					]);
					expect(interpreterStub.formatNodes.args[2][1].rootPath).toStrictEqual([
						{ elementName: "anyGroup", index: 3 }
					]);
				});
			});
		});

		describe("formatField", () => {
			const sandbox = Sinon.createSandbox();

			let interpreterStub: Sinon.SinonStubbedInstance<typeof Interpreter>;
			beforeAll(() => {
				interpreterStub = sandbox.stub(Interpreter);
				interpreterStub.formatField.restore();
			});
			beforeEach(() => {
				sandbox.reset();
			});
			afterAll(() => {
				sandbox.restore();
			});

			it("will return an empty string if `fieldFormatter` returns a falsy value", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock.setup((x) => x.fieldFormatter(TypeMoq.It.isAny())).returns(() => "");
				parametersMock.setup((x) => x.rootPath).returns(() => []);

				expect(
					Interpreter.formatField({ type: Expression.NodeType.FIELD, name: "anyName" }, parametersMock.object),
					""
				);
			});

			describe("given a `fieldFormatter` whose return value is part of the `ignoreFieldTextPatters` list", () => {
				it("returns this return value", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.fieldFormatter(TypeMoq.It.isAny())).returns(() => "%%PATTERN%%");
					parametersMock.setup((x) => x.ignoreFieldTextPatterns).returns(() => ["%%PATTERN%%"]);
					parametersMock.setup((x) => x.rootPath).returns(() => []);

					expect(
						Interpreter.formatField({ type: Expression.NodeType.FIELD, name: "anyName" }, parametersMock.object),
						"%%PATTERN%%"
					);
				});
			});

			describe("given a `fieldFormatter` whose return value is not part of the `ignoreFieldTextPatters` list", () => {
				it("returns the encoded return value", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.fieldFormatter(TypeMoq.It.isAny())).returns(() => "%%PATTERN%%");
					parametersMock.setup((x) => x.ignoreFieldTextPatterns).returns(() => []);
					parametersMock.setup((x) => x.rootPath).returns(() => []);

					expect(
						Interpreter.formatField({ type: Expression.NodeType.FIELD, name: "anyName" }, parametersMock.object),
						"&#37;&#37;PATTERN&#37;&#37;"
					);
				});

				it("returns a <br /> tag for each line break", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.fieldFormatter(TypeMoq.It.isAny())).returns(() => "\ntest\n%%PATTERN%%\n");
					parametersMock.setup((x) => x.ignoreFieldTextPatterns).returns(() => []);
					parametersMock.setup((x) => x.rootPath).returns(() => []);

					expect(
						Interpreter.formatField({ type: Expression.NodeType.FIELD, name: "anyName" }, parametersMock.object),
						"<br />test<br />&#37;&#37;PATTERN&#37;&#37;<br />"
					);
				});
			});
		});

		describe("formatCase", () => {
			const sandbox = Sinon.createSandbox();

			let interpreterStub: Sinon.SinonStubbedInstance<typeof Interpreter>;
			beforeAll(() => {
				interpreterStub = sandbox.stub(Interpreter);
				interpreterStub.formatCase.restore();
			});
			beforeEach(() => {
				sandbox.reset();
			});
			afterAll(() => {
				sandbox.restore();
			});

			it("will throw if getValue returns something else than `FieldInstanceValue`", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => undefined);

				expect(() => {
					Interpreter.formatCase(
						{
							type: Expression.NodeType.CASE,
							name: "anyName",
							operation: Expression.CaseOperation.EQUAL,
							content: 42,
							children: [{ type: Expression.NodeType.STRING, content: "any" }]
						},
						parametersMock.object
					);
				}).toThrow();
			});

			it("will return an empty string if the condition `equal` does not match", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock
					.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
					.returns(() => new Date("1999-12-31T12:34:56.000Z"));
				parametersMock.setup((x) => x.rootPath).returns(() => []);
				interpreterStub.formatNodes.returns("any");

				expect(
					Interpreter.formatCase(
						{
							type: Expression.NodeType.CASE,
							name: "anyName",
							operation: Expression.CaseOperation.EQUAL,
							content: new Date("1999-12-31T12:34:55.000Z"),
							children: [{ type: Expression.NodeType.STRING, content: "any" }]
						},
						parametersMock.object
					),
					""
				);
			});

			describe("if the condition `equal` matches", () => {
				it("will return the return value of `formatNodes` if the `children` are not empty", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock
						.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
						.returns(() => new Date("1999-12-31T12:34:56.000Z"));
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("any");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.EQUAL,
								content: new Date("1999-12-31T12:34:56.000Z"),
								children: [{ type: Expression.NodeType.STRING, content: "any" }]
							},
							parametersMock.object
						),
						"any"
					);
				});

				it("will return an empty string if the `children` are empty", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock
						.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
						.returns(() => new Date("1999-12-31T12:34:56.000Z"));
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("any");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.EQUAL,
								content: new Date("1999-12-31T12:34:56.000Z"),
								children: []
							},
							parametersMock.object
						),
						""
					);
				});
			});

			it("will return an empty string if the condition `not_equal` does not match", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock
					.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
					.returns(() => new Date("1999-12-31T12:34:56.000Z"));
				parametersMock.setup((x) => x.rootPath).returns(() => []);
				interpreterStub.formatNodes.returns("any");

				expect(
					Interpreter.formatCase(
						{
							type: Expression.NodeType.CASE,
							name: "anyName",
							operation: Expression.CaseOperation.NOT_EQUAL,
							content: new Date("1999-12-31T12:34:56.000Z"),
							children: [{ type: Expression.NodeType.STRING, content: "any" }]
						},
						parametersMock.object
					),
					""
				);
			});

			describe("if the condition `not_equal` matches", () => {
				it("will return the return value of `formatNodes` if the `children` are not empty", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock
						.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
						.returns(() => new Date("1999-12-31T12:34:56.000Z"));
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("any");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.NOT_EQUAL,
								content: new Date("1999-12-31T12:34:55.000Z"),
								children: [{ type: Expression.NodeType.STRING, content: "any" }]
							},
							parametersMock.object
						),
						"any"
					);
				});

				it("will return an empty string if the `children` are empty", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock
						.setup((x) => x.valueGetter(TypeMoq.It.isAny()))
						.returns(() => new Date("1999-12-31T12:34:56.000Z"));
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("any");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.NOT_EQUAL,
								content: new Date("1999-12-31T12:34:55.000Z"),
								children: []
							},
							parametersMock.object
						),
						""
					);
				});
			});

			describe("null value is treated as empty string", () => {
				it("will not match `not_equal` when valueGetter returns null and content is empty string", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => null);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("any");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.NOT_EQUAL,
								content: "",
								children: [{ type: Expression.NodeType.STRING, content: "any" }]
							},
							parametersMock.object
						)
					).toEqual("");
				});

				it("will match `equal` when valueGetter returns null and content is empty string", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => null);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("matched");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.EQUAL,
								content: "",
								children: [{ type: Expression.NodeType.STRING, content: "matched" }]
							},
							parametersMock.object
						)
					).toEqual("matched");
				});

				it("will match `not_equal` when valueGetter returns null and content is non-empty", () => {
					const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
					parametersMock.setup((x) => x.valueGetter(TypeMoq.It.isAny())).returns(() => null);
					parametersMock.setup((x) => x.rootPath).returns(() => []);
					interpreterStub.formatNodes.returns("matched");

					expect(
						Interpreter.formatCase(
							{
								type: Expression.NodeType.CASE,
								name: "anyName",
								operation: Expression.CaseOperation.NOT_EQUAL,
								content: "someValue",
								children: [{ type: Expression.NodeType.STRING, content: "matched" }]
							},
							parametersMock.object
						)
					).toEqual("matched");
				});
			});
		});

		describe("format", () => {
			const sandbox = Sinon.createSandbox();

			let interpreterStub: Sinon.SinonStubbedInstance<typeof Interpreter>;
			beforeAll(() => {
				interpreterStub = sandbox.stub(Interpreter);
				interpreterStub.format.restore();
			});
			beforeEach(() => {
				sandbox.reset();
			});
			afterAll(() => {
				sandbox.restore();
			});

			it("returns a string containing the markdown returned by `formatNodes` interpreted as HTML", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock
					.setup((x) => x.expressionTree)
					.returns(() => ({
						type: Expression.NodeType.ROOT,
						children: [{ type: Expression.NodeType.STRING, content: "**ABC**" }]
					}));
				parametersMock.setup((x) => x.noMarkup).returns(() => false);

				interpreterStub.formatNodes.returns("**ABC**");

				expect(Interpreter.format(parametersMock.object), "<p><strong>ABC</strong></p>\n");
			});

			it("returns a sanitized string containing the markdown returned by `formatNodes` interpreted as HTML", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock
					.setup((x) => x.expressionTree)
					.returns(() => ({
						type: Expression.NodeType.ROOT,
						children: [
							{
								type: Expression.NodeType.STRING,
								content: "[javascript:alert(0)](javascript:alert(0))"
							}
						]
					}));
				parametersMock.setup((x) => x.noMarkup).returns(() => false);

				interpreterStub.formatNodes.returns("[javascript:alert(0)](javascript:alert(0))");

				expect(Interpreter.format(parametersMock.object), "<p><a>javascript:alert(0)</a></p>\n");
			});

			it("will call `formatNodes` if children are provided in the expression tree", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock
					.setup((x) => x.expressionTree)
					.returns(() => ({
						type: Expression.NodeType.ROOT,
						children: [
							{ type: Expression.NodeType.STRING, content: "any1" },
							{ type: Expression.NodeType.STRING, content: "any2" }
						]
					}));

				interpreterStub.formatNodes.returns("");

				expect(() => {
					Interpreter.format(parametersMock.object);
				}).not.toThrow();

				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNode.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatNodes.calledOnce).toBeTruthy();
				expect(
					interpreterStub.formatNodes.calledWith(
						[
							{ type: Expression.NodeType.STRING, content: "any1" },
							{ type: Expression.NodeType.STRING, content: "any2" }
						],
						parametersMock.object
					)
				).toBeTruthy();
			});

			it("will not call `formatNodes` if no children are provided in the expression tree", () => {
				const parametersMock = TypeMoq.Mock.ofType<Interpreter.Parameters>();
				parametersMock
					.setup((x) => x.expressionTree)
					.returns(() => ({
						type: Expression.NodeType.ROOT,
						children: []
					}));

				interpreterStub.formatNodes.returns("");

				expect(() => {
					Interpreter.format(parametersMock.object);
				}).not.toThrow();

				expect(interpreterStub.formatCase.notCalled).toBeTruthy();
				expect(interpreterStub.formatField.notCalled).toBeTruthy();
				expect(interpreterStub.formatGroup.notCalled).toBeTruthy();
				expect(interpreterStub.formatMultiLingualText.notCalled).toBeTruthy();
				expect(interpreterStub.formatNode.notCalled).toBeTruthy();
				expect(interpreterStub.formatString.notCalled).toBeTruthy();
				expect(interpreterStub.formatToken.notCalled).toBeTruthy();

				expect(interpreterStub.formatNodes.notCalled).toBeTruthy();
			});
		});

		describe("format with `plainText` option", () => {
			function parameters(
				children: Expression.ChildNode[],
				overrides?: Partial<Interpreter.Parameters>
			): Interpreter.Parameters {
				return {
					expressionTree: { type: Expression.NodeType.ROOT, children },
					rootPath: [],
					fieldFormatter: () => "",
					valueGetter: () => undefined,
					documentModel: {} as DocumentModel,
					localizer: defaultLocalizerFactory({ locale: { language: "en", country: "US" } }),
					plainText: true,
					...overrides
				};
			}

			it("returns field text verbatim without HTML entity escaping", () => {
				const result = Interpreter.format(
					parameters([{ type: Expression.NodeType.FIELD, name: "CompanyName" }], {
						fieldFormatter: () => "Allianz Global Corporate & Specialty SE"
					})
				);

				expect(result).toEqual("Allianz Global Corporate & Specialty SE");
			});

			it("returns string literals verbatim without markdown encoding", () => {
				const result = Interpreter.format(parameters([{ type: Expression.NodeType.STRING, content: " & " }]));

				expect(result).toEqual(" & ");
			});

			it("does not interpret markdown", () => {
				const result = Interpreter.format(parameters([{ type: Expression.NodeType.STRING, content: "**ABC**" }]));

				expect(result).toEqual("**ABC**");
			});

			it("keeps line breaks in field text as raw newlines instead of <br /> tags", () => {
				const result = Interpreter.format(
					parameters([{ type: Expression.NodeType.FIELD, name: "anyName" }], {
						fieldFormatter: () => "line1\nline2"
					})
				);

				expect(result).toEqual("line1\nline2");
			});

			it("renders `newline` tokens as raw line breaks without markdown hard-break spaces", () => {
				const result = Interpreter.format(
					parameters([
						{ type: Expression.NodeType.STRING, content: "a" },
						{ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_LINE },
						{ type: Expression.NodeType.STRING, content: "b" }
					])
				);

				expect(result).toEqual("a\nb");
			});

			it("renders `newparagraph` tokens as raw double line breaks", () => {
				const result = Interpreter.format(
					parameters([
						{ type: Expression.NodeType.STRING, content: "a" },
						{ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_PARAGRAPH },
						{ type: Expression.NodeType.STRING, content: "b" }
					])
				);

				expect(result).toEqual("a\n\nb");
			});

			it("returns HTML-special field content verbatim (unsanitized by contract, text-sink only)", () => {
				const payload = '<img src=x onerror=alert(1)> & "quotes"';
				const result = Interpreter.format(
					parameters([{ type: Expression.NodeType.FIELD, name: "anyName" }], {
						fieldFormatter: () => payload
					})
				);

				expect(result).toEqual(payload);
			});

			it("does not affect the default mode: field content is still escaped and sanitized", () => {
				const result = Interpreter.format(
					parameters([{ type: Expression.NodeType.FIELD, name: "anyName" }], {
						plainText: undefined,
						fieldFormatter: () => "<img src=x onerror=alert(1)>"
					})
				);

				expect(result).not.toContain("<img");
				expect(result).toContain("&lt;img");
			});

			it("takes precedence over `noMarkup` without truncating the last character", () => {
				const result = Interpreter.format(
					parameters([{ type: Expression.NodeType.STRING, content: "abc" }], { noMarkup: true })
				);

				expect(result).toEqual("abc");
			});

			it("is structurally forbidden on `ExpressionOutput.Props` (dangerouslySetInnerHTML sink)", () => {
				type PropsAcceptPlainText = "plainText" extends keyof ExpressionOutput.Props ? true : false;
				const guard: PropsAcceptPlainText = false;

				expect(guard).toBe(false);
			});
		});
	});
});
