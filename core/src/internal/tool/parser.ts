// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { ErrorListener } from "antlr4";

import { ExpressionParser } from "../parser.js";
import { type ParsedExpression } from "../types.js";
import { noop } from "../utils/misc.js";

/**
 * Parse an expression DSL string into a {@link ParsedExpression.RootNode}. Throws an
 * Error carrying the first syntax error when the input does not parse.
 *
 * @public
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

	syntaxError(
		_recognizer: unknown,
		_offendingSymbol: unknown,
		line: number,
		column: number,
		message: string
	) {
		this.errors.push({ message });
	}
}

interface SyntaxError {
	message: string;
}
