// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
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
