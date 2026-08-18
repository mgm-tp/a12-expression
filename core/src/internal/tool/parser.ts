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

import "./polyfill.js";

import { ErrorListener } from "antlr4";

import { noop } from "../utils/misc.js";
import { ExpressionParser } from "../parser.js";
import { type ParsedExpression } from "../types.js";

/**
 * Parse an expression DSL string into a {@link ParsedExpression.RootNode}. Throws an
 * Error carrying the first syntax error when the input does not parse.
 *
 * Exposed via the `@com.mgmtp.a12.expression/expression-core/a12internal` entry for A12
 * packages (e.g. the Concept Graph a12expression language). Not part of the public
 * `index.ts` surface.
 */
export function parse(input: string): ParsedExpression.RootNode {
	const syntaxErrorListener = new SyntaxErrorListener();

	const result = ExpressionParser.parse(input, syntaxErrorListener);

	if (syntaxErrorListener.errors.length > 0) {
		const { message } = syntaxErrorListener.errors[0];
		throw new Error(`Expression parse error in: ${input}\n${message}`);
	}

	return result;
}

class SyntaxErrorListener implements ErrorListener<unknown> {
	readonly errors: SyntaxError[] = [];

	reportAmbiguity() {
		noop();
	}

	reportAttemptingFullContext() {
		noop();
	}

	reportContextSensitivity() {
		noop();
	}

	syntaxError(_recognizer: unknown, _offendingSymbol: unknown, line: number, column: number, message: string) {
		this.errors.push({ message });
	}
}

interface SyntaxError {
	message: string;
}
