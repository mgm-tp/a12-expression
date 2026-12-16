// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com
package com.mgmtp.a12.expression.parser;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class ExpressionNodeTest {

    @Test
    void records_haveStructuralEquality() {
        ExpressionNode a = new ExpressionNode.RootNode(List.of(new ExpressionNode.FieldNode("x")));
        ExpressionNode b = new ExpressionNode.RootNode(List.of(new ExpressionNode.FieldNode("x")));
        assertThat(a).isEqualTo(b);
    }

    @Test
    void groupNode_carriesOptionalDelimiter() {
        ExpressionNode.GroupNode g =
                new ExpressionNode.GroupNode("addr", Optional.of("; "), List.of());
        assertThat(g.delimiter()).contains("; ");
    }

    @Test
    void caseNode_carriesOperationAndContent() {
        ExpressionNode.CaseNode c = new ExpressionNode.CaseNode(
                "status", ExpressionNode.CaseOperation.NOT_EQUAL, "active", List.of());
        assertThat(c.operation()).isEqualTo(ExpressionNode.CaseOperation.NOT_EQUAL);
        assertThat(c.content()).isEqualTo("active");
    }
}
