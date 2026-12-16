// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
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
