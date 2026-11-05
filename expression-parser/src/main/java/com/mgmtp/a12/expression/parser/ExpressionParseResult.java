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
