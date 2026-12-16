// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
package com.mgmtp.a12.expression.parser;

import com.mgmtp.a12.expression.parser.internal.ExpressionLexer;
import com.mgmtp.a12.expression.parser.internal.ExpressionParser;
import org.antlr.v4.runtime.BaseErrorListener;
import org.antlr.v4.runtime.CharStreams;
import org.antlr.v4.runtime.CommonTokenStream;
import org.antlr.v4.runtime.RecognitionException;
import org.antlr.v4.runtime.Recognizer;
import org.antlr.v4.runtime.tree.ParseTreeWalker;

/**
 * Native ANTLR Java parser for A12 expressions, replacing the Nashorn-evaluated {@code parser.js}.
 * Stateless and thread-safe: every {@link #parse(String)} builds its own lexer and parser, so one
 * instance can be shared and reused.
 */
public final class NativeExpressionParser {

    public ExpressionParseResult parse(String input) {
        String safeInput = input == null ? "" : input;

        SyntaxErrorCollector errors = new SyntaxErrorCollector();

        ExpressionLexer lexer = new ExpressionLexer(CharStreams.fromString(safeInput));
        lexer.removeErrorListeners();
        lexer.addErrorListener(errors);

        ExpressionParser parser = new ExpressionParser(new CommonTokenStream(lexer));
        parser.removeErrorListeners();
        parser.addErrorListener(errors);

        ExpressionParser.ProgramContext tree = parser.program();

        if (errors.firstMessage != null) {
            return ExpressionParseResult.error(
                    "Expression parse error in: " + safeInput + "\n" + errors.firstMessage);
        }

        ExpressionAstBuilder builder = new ExpressionAstBuilder();
        ParseTreeWalker.DEFAULT.walk(builder, tree);
        return ExpressionParseResult.success(builder.getResult());
    }

    private static final class SyntaxErrorCollector extends BaseErrorListener {
        private String firstMessage;

        @Override
        public void syntaxError(
                Recognizer<?, ?> recognizer,
                Object offendingSymbol,
                int line,
                int charPositionInLine,
                String msg,
                RecognitionException e) {
            if (firstMessage == null) {
                firstMessage = msg;
            }
        }
    }
}
