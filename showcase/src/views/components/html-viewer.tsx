// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as prettier from "prettier";
import htmlParser from "prettier/plugins/html";
import * as React from "react";
import * as ReactDOM from "react-dom/server";
import SyntaxHighlighter from "react-syntax-highlighter";
import { monoBlue as HighlightStyle } from "react-syntax-highlighter/dist/esm/styles/hljs";
import { ThemeProvider, useTheme } from "styled-components";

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
