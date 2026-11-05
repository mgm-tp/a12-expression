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

import java.util.List;
import java.util.Optional;

/**
 * Typed A12 expression AST, the Java port of the node model in {@code core/src/internal/types.ts}.
 * Records give structural equality, which the parser tests and the golden corpus rely on.
 */
public sealed interface ExpressionNode
        permits ExpressionNode.RootNode, ExpressionNode.TokenNode, ExpressionNode.FieldNode,
                ExpressionNode.StringNode, ExpressionNode.GroupNode, ExpressionNode.CaseNode,
                ExpressionNode.MultilingualTextNode, ExpressionNode.TextNode {

    /** Token kinds, mirroring the TypeScript {@code TokenNodeType}. */
    enum TokenType { NEW_LINE, NEW_PARAGRAPH }

    /** Case condition operator, mirroring the TypeScript {@code CaseOperation}. */
    enum CaseOperation { EQUAL, NOT_EQUAL }

    record RootNode(List<ExpressionNode> children) implements ExpressionNode {}

    record TokenNode(TokenType name) implements ExpressionNode {}

    record FieldNode(String name) implements ExpressionNode {}

    record StringNode(String content) implements ExpressionNode {}

    record GroupNode(String name, Optional<String> delimiter, List<ExpressionNode> children)
            implements ExpressionNode {}

    record CaseNode(String name, CaseOperation operation, String content, List<ExpressionNode> children)
            implements ExpressionNode {}

    record MultilingualTextNode(List<TextNode> children) implements ExpressionNode {}

    record TextNode(String locale, String text) implements ExpressionNode {}
}
