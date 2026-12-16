// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
package com.mgmtp.a12.expression.parser;

/**
 * Outcome of {@link NativeExpressionParser#parse(String)}: either a parsed root node or a
 * syntax-error message. The wording matches the TypeScript facade in {@code tool/parser.ts}.
 */
public final class ExpressionParseResult {

    private final ExpressionNode.RootNode node;
    private final String errorMessage;

    private ExpressionParseResult(ExpressionNode.RootNode node, String errorMessage) {
        this.node = node;
        this.errorMessage = errorMessage;
    }

    public static ExpressionParseResult success(ExpressionNode.RootNode node) {
        return new ExpressionParseResult(node, null);
    }

    public static ExpressionParseResult error(String message) {
        return new ExpressionParseResult(null, message);
    }

    public boolean hasError() {
        return errorMessage != null;
    }

    /** The parsed root, or {@code null} when {@link #hasError()}. */
    public ExpressionNode.RootNode node() {
        return node;
    }

    /** The error message, or {@code null} on success. */
    public String errorMessage() {
        return errorMessage;
    }
}
