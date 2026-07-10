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

import { CharStream, CommonTokenStream, ErrorListener, ParseTreeWalker } from "antlr4";

import type { ParsedExpression } from "./types.js";
import { ExpressionListener } from "./listener.js";
import AntlrExpressionLexer from "./generated/ExpressionLexer.js";
import AntlrExpressionParser from "./generated/ExpressionParser.js";

/** @internal */
export namespace ExpressionParser {
	export function parse(input: string, errorListener?: ErrorListener<unknown>): ParsedExpression.RootNode {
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
