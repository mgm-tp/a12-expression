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

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class NativeExpressionParserTest {

    private final NativeExpressionParser parser = new NativeExpressionParser();

    private ExpressionNode.RootNode parse(String input) {
        ExpressionParseResult result = parser.parse(input);
        assertThat(result.hasError())
                .as("unexpected error for [%s]: %s", input, result.errorMessage())
                .isFalse();
        return result.node();
    }

    @Test
    void field_parsesAsFieldNode() {
        assertThat(parse("[firstName]").children())
                .containsExactly(new ExpressionNode.FieldNode("firstName"));
    }

    @Test
    void string_stripsQuotes() {
        assertThat(parse("\"hello world\"").children())
                .containsExactly(new ExpressionNode.StringNode("hello world"));
    }

    @Test
    void doubleNewline_isNewlineToken() {
        assertThat(parse("\n\n").children())
                .containsExactly(new ExpressionNode.TokenNode(ExpressionNode.TokenType.NEW_LINE));
    }

    @Test
    void tripleNewline_isNewparagraphToken() {
        assertThat(parse("\n\n\n").children())
                .containsExactly(new ExpressionNode.TokenNode(ExpressionNode.TokenType.NEW_PARAGRAPH));
    }

    @Test
    void group_withDelimiter_parsesGroupNode() {
        ExpressionNode.RootNode root = parse("kontext(items, delimiter = \"; \"){[name]}");
        assertThat(root.children()).containsExactly(
                new ExpressionNode.GroupNode(
                        "items",
                        Optional.of("; "),
                        List.of(new ExpressionNode.FieldNode("name"))));
    }

    @Test
    void group_withoutDelimiter_hasEmptyDelimiter() {
        ExpressionNode.RootNode root = parse("kontext(address){[street]}");
        ExpressionNode.GroupNode group = (ExpressionNode.GroupNode) root.children().get(0);
        assertThat(group.name()).isEqualTo("address");
        assertThat(group.delimiter()).isEmpty();
        assertThat(group.children()).containsExactly(new ExpressionNode.FieldNode("street"));
    }

    @Test
    void nestedGroups_threadChildren() {
        ExpressionNode.RootNode root = parse("kontext(outer){kontext(inner){[leaf]}}");
        ExpressionNode.GroupNode outer = (ExpressionNode.GroupNode) root.children().get(0);
        ExpressionNode.GroupNode inner = (ExpressionNode.GroupNode) outer.children().get(0);
        assertThat(inner.name()).isEqualTo("inner");
        assertThat(inner.children()).containsExactly(new ExpressionNode.FieldNode("leaf"));
    }

    @Test
    void siblingOperations_doNotShareChildren() {
        ExpressionNode.RootNode root = parse("kontext(a){[x]}kontext(b){[y]}");
        assertThat(root.children()).containsExactly(
                new ExpressionNode.GroupNode("a", Optional.empty(),
                        List.of(new ExpressionNode.FieldNode("x"))),
                new ExpressionNode.GroupNode("b", Optional.empty(),
                        List.of(new ExpressionNode.FieldNode("y"))));
    }

    @Test
    void caseOperation_parsesCaseNode() {
        ExpressionNode.RootNode root = parse("case [status] = \"active\" {[label]}");
        assertThat(root.children()).containsExactly(
                new ExpressionNode.CaseNode(
                        "status",
                        ExpressionNode.CaseOperation.EQUAL,
                        "active",
                        List.of(new ExpressionNode.FieldNode("label"))));
    }

    @Test
    void caseOperation_notEqual() {
        ExpressionNode.RootNode root = parse("case [g] != \"m\" {\"x\"}");
        ExpressionNode.CaseNode node = (ExpressionNode.CaseNode) root.children().get(0);
        assertThat(node.operation()).isEqualTo(ExpressionNode.CaseOperation.NOT_EQUAL);
    }

    @Test
    void multilingual_parsesTextNodes() {
        ExpressionNode.RootNode root = parse("(en:\"hi\",de:\"hallo\")");
        assertThat(root.children()).containsExactly(
                new ExpressionNode.MultilingualTextNode(List.of(
                        new ExpressionNode.TextNode("en", "hi"),
                        new ExpressionNode.TextNode("de", "hallo"))));
    }

    @Test
    void unbalanced_reportsErrorWithPreservedWrapper() {
        ExpressionParseResult result = parser.parse("[unclosed");
        assertThat(result.hasError()).isTrue();
        assertThat(result.node()).isNull();
        assertThat(result.errorMessage()).startsWith("Expression parse error in: [unclosed\n");
    }

    @Test
    void nullInput_parsesAsEmptyRoot() {
        assertThat(parse(null).children()).isEmpty();
    }
}
