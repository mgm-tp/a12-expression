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
