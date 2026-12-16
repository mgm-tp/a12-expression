// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";
import { styled, css, useTheme } from "styled-components";

import { ExpressionInterpreter, ExpressionOutput } from "@com.mgmtp.a12.expression/expression-core";
import { LocalizerContext } from "@com.mgmtp.a12.utils/utils-localization-react";
import {
	Typography,
	LayoutGrid,
	ContentBoxElements,
	ActionContentbox
} from "@com.mgmtp.a12.widgets/widgets-core";

import { ConfigContext } from "../contexts/index.js";
import { type ModelData } from "../hooks/index.js";
import { defaultExpressionOutputPropsFactory } from "../utils/output-props-factory.js";

import { ExpressionEditor } from "./expression-editor.js";
import { HtmlViewer } from "./html-viewer.js";

const { Row, Column, Grid } = LayoutGrid;

interface MasterPanelProps extends ModelData {
	expression: string;
	onExpressionChanged(expression: string): void;
}

export const MasterPanel: React.FC<MasterPanelProps> = props => {
	const { pageConfig, locale } = React.useContext(ConfigContext);
	const { expression, onExpressionChanged, documentModel, document } = props;
	const { localizer, conversion } = React.useContext(LocalizerContext);
	const theme = useTheme();

	const expressionOutputProps: ExpressionOutput.Props = React.useMemo(() => {
		const params = { expression, documentModel, document, locale, localizer, theme, conversion };

		return {
			...defaultExpressionOutputPropsFactory(params),
			...pageConfig?.expressionOutputPropsFactory?.(params)
		};
	}, [conversion, document, documentModel, expression, locale, localizer, pageConfig, theme]);

	const rawHtml = React.useMemo(() => {
		if (!pageConfig?.replacers) {
			return "";
		}

		return Object.entries(pageConfig.replacers).reduce((content, [pattern, componentProvider]) => {
			return content.replace(new RegExp(pattern, "g"), componentProvider(theme));
		}, ExpressionInterpreter.format(expressionOutputProps));
	}, [expressionOutputProps, pageConfig, theme]);

	return (
		<ActionContentbox
			headingElements={<ContentBoxElements.Title text={pageConfig?.title} />}
			padding={"24px"}
		>
			<Grid fitToParent>
				<Row>
					<Column size={{ sm: 12, md: 12, lg: 12 }} height={{ lg: "50%", md: "50%", sm: "50%" }}>
						<ExpressionEditor expression={expression} onExpressionChanged={onExpressionChanged} />
					</Column>
				</Row>
				<Row>
					<Column size={{ sm: 12, md: 12, lg: 12 }}>
						<div style={{ display: "flex", flexDirection: "column" }}>
							<Typography.Section>
								<Typography.Headline level={5}>Output</Typography.Headline>
								{pageConfig?.replacers ? (
									<DangerousExpressionOutput dangerouslySetInnerHTML={{ __html: rawHtml }} />
								) : (
									<StyledExpressionOutput {...expressionOutputProps} />
								)}
							</Typography.Section>
							<Typography.Section>
								<Typography.Headline level={5}>Raw HTML</Typography.Headline>
								<HtmlViewer expressionOutputProps={expressionOutputProps} rawHtml={rawHtml} />
							</Typography.Section>
						</div>
					</Column>
				</Row>
			</Grid>
		</ActionContentbox>
	);
};

const outputStyled = css`
	background-color: #eaeef3;
	padding: 0.5em;
	width: 100%;
	margin: 12px 0;
`;

const StyledExpressionOutput = styled(ExpressionOutput)`
	${outputStyled}
`;

const DangerousExpressionOutput = styled.div`
	${outputStyled}
`;
