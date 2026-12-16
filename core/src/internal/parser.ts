// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { CharStream, CommonTokenStream, ErrorListener, ParseTreeWalker } from "antlr4";

import AntlrExpressionLexer from "./generated/ExpressionLexer.js";
import AntlrExpressionParser from "./generated/ExpressionParser.js";
import { ExpressionListener } from "./listener.js";
import type { ParsedExpression } from "./types.js";

/** @internal */
export namespace ExpressionParser {
	export function parse(
		input: string,
		errorListener?: ErrorListener<unknown>
	): ParsedExpression.RootNode {
		const chars = new CharStream(input);
		const lexer = new AntlrExpressionLexer(chars);
		const tokens = new CommonTokenStream(lexer);
		const parser = new AntlrExpressionParser(tokens);

		// Remove default console error listeners to prevent error output to console
		lexer.removeErrorListeners();
		parser.removeErrorListeners();

		if (errorListener) {
			lexer.addErrorListener(errorListener);
			parser.addErrorListener(errorListener);
		}

		const listener = new ExpressionListener();

		new ParseTreeWalker().walk(listener, parser.program());

		return listener.getResult();
	}
}
