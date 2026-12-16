// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { ParseTreeListener } from "antlr4";

/**
 * This internal import is a workaround to avoid bundling luxon package as dependency of utils localization package
 * since it contains some new features that are not supported by the current version of consistency check in FE
 */
import { Locale } from "@com.mgmtp.a12.utils/utils-localization";

import type AntlrExpressionListener from "./generated/ExpressionListener.js";
import {
	type CaseOperationContext,
	type DelimiterOptionContext,
	type GroupOperationContext,
	type LocalizedTextContext,
	type LocalizedTextsContext,
	type MultilingualValueContext,
	type StringValueContext,
	type TokenElementContext,
	type ValueElementContext
} from "./generated/ExpressionParser.js";
import { Expression, type ParsedExpression } from "./types.js";
import { noop } from "./utils/misc.js";

/** @internal */
export class ExpressionListener implements AntlrExpressionListener, ParseTreeListener {
	stacks: ParsedExpression.ChildNode[][] = [[]];
	depth = 0;

	enterTokenElement(context: TokenElementContext) {
		if (context.NEWLINE()) {
			this.getCurrentStack().push({
				type: Expression.NodeType.TOKEN,
				name: Expression.TokenNodeType.NEW_LINE
			});
		} else if (context.NEWPARAGRAPH()) {
			this.getCurrentStack().push({
				type: Expression.NodeType.TOKEN,
				name: Expression.TokenNodeType.NEW_PARAGRAPH
			});
		} else {
			throw new Error("Invalid token");
		}
	}

	enterValueElement(context: ValueElementContext) {
		if (context.fieldValue()) {
			this.getCurrentStack().push({
				type: Expression.NodeType.FIELD,
				name: context.fieldValue().fieldName().getText()
			});
		} else if (context.stringValue()) {
			this.getCurrentStack().push({
				type: Expression.NodeType.STRING,
				content: this.getRawString(context.stringValue())
			});
		} else if (context.multilingualValue()) {
			this.getCurrentStack().push(this.getMultilingualTextNode(context.multilingualValue()));
		} else {
			throw new Error("Invalid value element");
		}
	}

	getMultilingualTextNode(
		context: MultilingualValueContext
	): ParsedExpression.MultilingualTextNode {
		const textNodes: ParsedExpression.TextNode[] = [];

		const localizedTexts: LocalizedTextsContext = context.localizedTexts();
		let localizedTextIndex = 0,
			localizedText: LocalizedTextContext | null;

		while ((localizedText = localizedTexts.localizedText(localizedTextIndex++))) {
			textNodes.push({
				type: Expression.NodeType.TEXT,
				locale: Locale.toString(Locale.fromString(localizedText.locale().getText())),
				text: this.getRawString(localizedText.stringValue())
			});
		}

		return { type: Expression.NodeType.MULTILINGUAL_TEXT, children: textNodes };
	}

	getRawString(context: StringValueContext): string {
		return context.getText().slice(1, -1);
	}

	enterOperationElement() {
		this.stacks[++this.depth] = [];
	}

	exitGroupOperation(context: GroupOperationContext) {
		const groupNode: ParsedExpression.GroupNode = {
			type: Expression.NodeType.GROUP,
			// optional chaining is needed for invalid expression
			name: context.fieldName()?.getText(),
			children: this.getCurrentStack()
		};

		--this.depth;

		const delimiter = this.getGroupOptions(context.delimiterOption());
		this.getCurrentStack().push(delimiter ? { ...groupNode, delimiter } : groupNode);
	}

	getGroupOptions(context: DelimiterOptionContext | undefined): string | undefined {
		return context?.stringValue() ? this.getRawString(context.stringValue()) : undefined;
	}

	exitCaseOperation(context: CaseOperationContext) {
		const caseNode: ParsedExpression.CaseNode = {
			type: Expression.NodeType.CASE,
			name: context.fieldValue().fieldName().getText(),
			operation:
				context.operator().getText() === "="
					? Expression.CaseOperation.EQUAL
					: Expression.CaseOperation.NOT_EQUAL,
			content: this.getRawString(context.stringValue()),
			children: this.getCurrentStack()
		};

		--this.depth;
		this.getCurrentStack().push(caseNode);
	}

	getCurrentStack() {
		return this.stacks[this.depth];
	}

	getResult(): ParsedExpression.RootNode {
		return { type: Expression.NodeType.ROOT, children: this.getCurrentStack() };
	}

	enterEveryRule() {
		noop();
	}

	exitEveryRule() {
		noop();
	}

	visitErrorNode() {
		noop();
	}

	visitTerminal() {
		noop();
	}
}
