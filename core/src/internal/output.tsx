// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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

export const ExpressionOutput: React.FC<ExpressionOutput.Props> = React.memo(props => {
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
		[
			documentModel,
			expressionTree,
			fieldFormatter,
			ignoreFieldTextPatterns,
			localizer,
			noMarkup,
			rootPath,
			valueGetter
		]
	);

	const HtmlTag = React.useMemo(() => (asSpan ? "span" : "div"), [asSpan]);

	return <HtmlTag className={className} dangerouslySetInnerHTML={{ __html: htmlContent }} />;
});
