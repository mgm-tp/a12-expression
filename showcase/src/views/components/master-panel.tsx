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
import { styled, css, useTheme } from "styled-components";

import { LocalizerContext } from "@com.mgmtp.a12.utils/utils-localization-react";
import { ExpressionInterpreter, ExpressionOutput } from "@com.mgmtp.a12.expression/expression-core";
import {
	Typography,
	LayoutGrid,
	ContentBoxElements,
	ActionContentbox,
	type DefaultThemeType
} from "@com.mgmtp.a12.widgets/widgets-core";

import { HtmlViewer } from "./html-viewer.js";
import { type ModelData } from "../hooks/index.js";
import { ConfigContext } from "../contexts/index.js";
import { ExpressionEditor } from "./expression-editor.js";
import { defaultExpressionOutputPropsFactory } from "../utils/output-props-factory.js";

const { Row, Column, Grid } = LayoutGrid;

interface MasterPanelProps extends ModelData {
	expression: string;
	onExpressionChanged(expression: string): void;
}

export const MasterPanel: React.FC<MasterPanelProps> = (props) => {
	const { pageConfig, locale } = React.useContext(ConfigContext);
	const { expression, onExpressionChanged, documentModel, document } = props;
	const { localizer, conversion } = React.useContext(LocalizerContext);
	const theme = useTheme() as DefaultThemeType;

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
		<ActionContentbox headingElements={<ContentBoxElements.Title text={pageConfig?.title} />} padding={"24px"}>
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
