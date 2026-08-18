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

/**
 * `@com.mgmtp.a12.expression/expression-core/a12internal`
 *
 * Internal-but-shared API for A12 packages that need the expression DSL parse tree
 * directly — chiefly the Concept Graph `a12expression` language, which round-trips the
 * `expression: string` wire to and from a structured model.
 *
 * Stability: this entry is NOT the semver-frozen public surface (that is the package
 * root, `index.ts`). It may change with the AST. Consume it only from A12 packages.
 */
export { parse } from "./internal/tool/parser.js";
export { stringify } from "./internal/tool/stringify.js";
// `Expression` carries runtime members (NodeType / CaseOperation / TokenNodeType enums
// + isAssignableFrom guards), so it is a value export. `ParsedExpression` is type-only.
export { Expression } from "./internal/types.js";
export type { ParsedExpression } from "./internal/types.js";
