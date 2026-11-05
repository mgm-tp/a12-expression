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

import * as React from "react";

import { ExpressionInterpreter } from "./interpreter.js";

export namespace ExpressionOutput {
	/**
	 * `plainText` is structurally forbidden: this component renders via
	 * `dangerouslySetInnerHTML` and must never receive unsanitized output.
	 */
	export interface Props extends Omit<ExpressionInterpreter.Parameters, "plainText"> {
		readonly className?: string;
		readonly asSpan?: boolean;
	}
}

export const ExpressionOutput: React.FC<ExpressionOutput.Props> = React.memo((props) => {
	const {
		asSpan,
		rootPath,
		noMarkup,
		className,
		localizer,
		valueGetter,
		documentModel,
		fieldFormatter,
		expressionTree,
		ignoreFieldTextPatterns
	} = props;

	const htmlContent = React.useMemo(
		() =>
			ExpressionInterpreter.format({
				rootPath,
				noMarkup,
				localizer,
				valueGetter,
				documentModel,
				fieldFormatter,
				expressionTree,
				ignoreFieldTextPatterns
			}),
		[documentModel, expressionTree, fieldFormatter, ignoreFieldTextPatterns, localizer, noMarkup, rootPath, valueGetter]
	);

	const HtmlTag = React.useMemo(() => (asSpan ? "span" : "div"), [asSpan]);

	return <HtmlTag className={className} dangerouslySetInnerHTML={{ __html: htmlContent }} />;
});
