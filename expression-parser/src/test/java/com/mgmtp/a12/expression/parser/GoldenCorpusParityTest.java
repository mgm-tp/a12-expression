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

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.InputStream;
import java.util.List;
import java.util.stream.Stream;
import java.util.stream.StreamSupport;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

/**
 * Java half of the cross-language corpus. The TypeScript half lives in
 * {@code core/test/golden-corpus.test.ts} and asserts the same file, pinning both parsers together.
 */
class GoldenCorpusParityTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private final NativeExpressionParser parser = new NativeExpressionParser();

    static Stream<Arguments> corpus() throws Exception {
        try (InputStream in = GoldenCorpusParityTest.class.getResourceAsStream(
                "/expression-golden-corpus.json")) {
            JsonNode entries = MAPPER.readTree(in);
            return StreamSupport.stream(entries.spliterator(), false)
                    .map(entry -> Arguments.of(entry.get("expression").asText(), entry.get("ast")))
                    .toList()
                    .stream();
        }
    }

    @ParameterizedTest
    @MethodSource("corpus")
    void javaParse_matchesCanonicalAst(String expression, JsonNode expectedAst) {
        ExpressionParseResult result = parser.parse(expression);
        assertThat(result.hasError())
                .as("error for [%s]: %s", expression, result.errorMessage())
                .isFalse();
        assertThat(toCanonical(result.node())).isEqualTo(expectedAst);
    }

    /** Canonical JSON encoding shared with the TypeScript side of the corpus. */
    private static JsonNode toCanonical(ExpressionNode node) {
        ObjectNode obj = MAPPER.createObjectNode();
        switch (node) {
            case ExpressionNode.RootNode n -> {
                obj.put("type", "root");
                obj.set("children", children(n.children()));
            }
            case ExpressionNode.FieldNode n -> {
                obj.put("type", "field");
                obj.put("name", n.name());
            }
            case ExpressionNode.StringNode n -> {
                obj.put("type", "string");
                obj.put("content", n.content());
            }
            case ExpressionNode.TokenNode n -> {
                obj.put("type", "token");
                obj.put("name", n.name() == ExpressionNode.TokenType.NEW_LINE ? "newline" : "newparagraph");
            }
            case ExpressionNode.GroupNode n -> {
                obj.put("type", "group");
                obj.put("name", n.name());
                n.delimiter().ifPresentOrElse(
                        delimiter -> obj.put("delimiter", delimiter),
                        () -> obj.putNull("delimiter"));
                obj.set("children", children(n.children()));
            }
            case ExpressionNode.CaseNode n -> {
                obj.put("type", "case");
                obj.put("name", n.name());
                obj.put("operation", n.operation() == ExpressionNode.CaseOperation.EQUAL ? "equal" : "not_equal");
                obj.put("content", n.content());
                obj.set("children", children(n.children()));
            }
            case ExpressionNode.MultilingualTextNode n -> {
                obj.put("type", "multilingualtext");
                ArrayNode texts = MAPPER.createArrayNode();
                n.children().forEach(text -> texts.add(toCanonical(text)));
                obj.set("children", texts);
            }
            case ExpressionNode.TextNode n -> {
                obj.put("type", "text");
                obj.put("locale", n.locale());
                obj.put("text", n.text());
            }
        }
        return obj;
    }

    private static ArrayNode children(List<ExpressionNode> children) {
        ArrayNode array = MAPPER.createArrayNode();
        children.forEach(child -> array.add(toCanonical(child)));
        return array;
    }
}
