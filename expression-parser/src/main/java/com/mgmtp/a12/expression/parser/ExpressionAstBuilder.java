// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
package com.mgmtp.a12.expression.parser;

import com.mgmtp.a12.expression.parser.internal.ExpressionBaseListener;
import com.mgmtp.a12.expression.parser.internal.ExpressionParser;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * ANTLR listener building a typed {@link ExpressionNode} tree, the Java port of the TypeScript
 * {@code ExpressionListener} in {@code core/src/internal/listener.ts}.
 */
final class ExpressionAstBuilder extends ExpressionBaseListener {

    private final List<List<ExpressionNode>> stacks = new ArrayList<>();
    private int depth;

    ExpressionAstBuilder() {
        stacks.add(new ArrayList<>());
    }

    @Override
    public void enterTokenElement(ExpressionParser.TokenElementContext ctx) {
        if (ctx.NEWLINE() != null) {
            currentStack().add(new ExpressionNode.TokenNode(ExpressionNode.TokenType.NEW_LINE));
        } else if (ctx.NEWPARAGRAPH() != null) {
            currentStack().add(new ExpressionNode.TokenNode(ExpressionNode.TokenType.NEW_PARAGRAPH));
        }
    }

    @Override
    public void enterValueElement(ExpressionParser.ValueElementContext ctx) {
        if (ctx.fieldValue() != null) {
            currentStack().add(new ExpressionNode.FieldNode(ctx.fieldValue().fieldName().getText()));
        } else if (ctx.stringValue() != null) {
            currentStack().add(new ExpressionNode.StringNode(rawString(ctx.stringValue())));
        } else if (ctx.multilingualValue() != null) {
            currentStack().add(multilingualTextNode(ctx.multilingualValue()));
        }
    }

    @Override
    public void enterOperationElement(ExpressionParser.OperationElementContext ctx) {
        // Mirrors the TypeScript `stacks[++depth] = []`: a fresh stack at the incremented depth,
        // overwriting any stale one a preceding sibling operation left behind.
        depth++;
        if (depth < stacks.size()) {
            stacks.set(depth, new ArrayList<>());
        } else {
            stacks.add(new ArrayList<>());
        }
    }

    @Override
    public void exitGroupOperation(ExpressionParser.GroupOperationContext ctx) {
        String name = ctx.fieldName() != null ? ctx.fieldName().getText() : null;
        Optional<String> delimiter = groupDelimiter(ctx.delimiterOption());
        List<ExpressionNode> children = currentStack();
        depth--;
        currentStack().add(new ExpressionNode.GroupNode(name, delimiter, children));
    }

    @Override
    public void exitCaseOperation(ExpressionParser.CaseOperationContext ctx) {
        String name = ctx.fieldValue().fieldName().getText();
        ExpressionNode.CaseOperation operation = "=".equals(ctx.operator().getText())
                ? ExpressionNode.CaseOperation.EQUAL
                : ExpressionNode.CaseOperation.NOT_EQUAL;
        String content = rawString(ctx.stringValue());
        List<ExpressionNode> children = currentStack();
        depth--;
        currentStack().add(new ExpressionNode.CaseNode(name, operation, content, children));
    }

    ExpressionNode.RootNode getResult() {
        return new ExpressionNode.RootNode(stacks.get(0));
    }

    private ExpressionNode.MultilingualTextNode multilingualTextNode(
            ExpressionParser.MultilingualValueContext ctx) {
        List<ExpressionNode.TextNode> textNodes = new ArrayList<>();
        ExpressionParser.LocalizedTextsContext localizedTexts = ctx.localizedTexts();
        for (int i = 0; localizedTexts.localizedText(i) != null; i++) {
            ExpressionParser.LocalizedTextContext localizedText = localizedTexts.localizedText(i);
            textNodes.add(new ExpressionNode.TextNode(
                    localizedText.locale().getText(), rawString(localizedText.stringValue())));
        }
        return new ExpressionNode.MultilingualTextNode(textNodes);
    }

    private Optional<String> groupDelimiter(ExpressionParser.DelimiterOptionContext ctx) {
        return (ctx != null && ctx.stringValue() != null)
                ? Optional.of(rawString(ctx.stringValue()))
                : Optional.empty();
    }

    private List<ExpressionNode> currentStack() {
        return stacks.get(depth);
    }

    private static String rawString(ExpressionParser.StringValueContext ctx) {
        String text = ctx.getText();
        return text.substring(1, text.length() - 1);
    }
}
