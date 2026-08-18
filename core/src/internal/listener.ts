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

import { ParseTreeListener } from "antlr4";

/**
 * This internal import is a workaround to avoid bundling luxon package as dependency of utils localization package
 * since it contains some new features that are not supported by the current version of consistency check in FE
 */
import { Locale } from "@com.mgmtp.a12.utils/utils-localization/lib/main/localization/Locale.js";

import { noop } from "./utils/misc.js";
import { Expression, type ParsedExpression } from "./types.js";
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

/** @internal */
export class ExpressionListener implements AntlrExpressionListener, ParseTreeListener {
	stacks: ParsedExpression.ChildNode[][] = [[]];
	depth = 0;

	enterTokenElement(context: TokenElementContext) {
		if (context.NEWLINE()) {
			this.getCurrentStack().push({ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_LINE });
		} else if (context.NEWPARAGRAPH()) {
			this.getCurrentStack().push({ type: Expression.NodeType.TOKEN, name: Expression.TokenNodeType.NEW_PARAGRAPH });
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

	getMultilingualTextNode(context: MultilingualValueContext): ParsedExpression.MultilingualTextNode {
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
				context.operator().getText() === "=" ? Expression.CaseOperation.EQUAL : Expression.CaseOperation.NOT_EQUAL,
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
