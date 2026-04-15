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
 * 1. Open-Source License – EUPL v1.2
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
 * THIS SOFTWARE IS PROVIDED “AS IS” AND WITHOUT WARRANTY OF ANY KIND,
 * WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NON-INFRINGEMENT, EXCEPT WHERE SUCH DISCLAIMERS ARE HELD TO BE
 * LEGALLY INVALID. SEE THE RESPECTIVE LICENSE TEXT FOR DETAILS.
 */

import * as React from "react";
import * as prettier from "prettier";
import * as ReactDOM from "react-dom/server";
import htmlParser from "prettier/plugins/html";
import SyntaxHighlighter from "react-syntax-highlighter";
import { ThemeProvider, useTheme } from "styled-components";
import { monoBlue as HighlightStyle } from "react-syntax-highlighter/dist/esm/styles/hljs";

import { ExpressionOutput } from "@com.mgmtp.a12.expression/expression-core";

interface HtmlViewerProps {
	expressionOutputProps: ExpressionOutput.Props;
	rawHtml: string;
}

export const HtmlViewer: React.FC<HtmlViewerProps> = ({ expressionOutputProps, rawHtml }) => {
	const theme = useTheme();

	const [formattedHtml, setFormattedHtml] = React.useState("");

	React.useEffect(() => {
		prettier
			.format(
				rawHtml ||
					ReactDOM.renderToString(
						<ThemeProvider theme={theme}>
							<ExpressionOutput {...expressionOutputProps} />
						</ThemeProvider>
					),
				{
					parser: "html",
					plugins: [htmlParser]
				}
			)
			.then(setFormattedHtml);
	}, [expressionOutputProps, rawHtml, theme]);

	return (
		<SyntaxHighlighter language="html" style={HighlightStyle}>
			{formattedHtml}
		</SyntaxHighlighter>
	);
};
