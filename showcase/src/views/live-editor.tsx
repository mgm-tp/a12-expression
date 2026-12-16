// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";

import { LayoutGrid, ProgressIndicator } from "@com.mgmtp.a12.widgets/widgets-core";

import { DetailedPanel } from "./components/detailed-panel.js";
import { MasterPanel } from "./components/master-panel.js";
import { ConfigContext, QUERY_KEY, QueryContext } from "./contexts/index.js";
import { useModelData } from "./hooks/index.js";

const { Grid, Row, Column } = LayoutGrid;

export const LiveEditor = () => {
	const { query, setQuery } = React.useContext(QueryContext);
	const { pageConfig } = React.useContext(ConfigContext);
	const [expression, setExpression] = React.useState(
		() => query[QUERY_KEY.EXPRESSION] ?? pageConfig?.initialExpression ?? ""
	);

	const onExpressionChanged = React.useCallback(
		(expression: string) => {
			setExpression(expression);
			setQuery?.(currentQueries => ({ ...currentQueries, [QUERY_KEY.EXPRESSION]: expression }));
		},
		[setQuery]
	);

	const data = useModelData();

	if (!data) {
		return <ProgressIndicator />;
	}

	return (
		<Grid fitToParent>
			<Row>
				<Column size={{ sm: 12, md: 12, lg: 6 }}>
					<MasterPanel
						expression={expression}
						onExpressionChanged={onExpressionChanged}
						{...data}
					/>
				</Column>
				<Column size={{ sm: 12, md: 12, lg: 6 }}>
					<DetailedPanel expression={expression} {...data} />
				</Column>
			</Row>
		</Grid>
	);
};
