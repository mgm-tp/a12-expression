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

import { LayoutGrid, ProgressIndicator } from "@com.mgmtp.a12.widgets/widgets-core";

import { useModelData } from "./hooks/index.js";
import { MasterPanel } from "./components/master-panel.js";
import { DetailedPanel } from "./components/detailed-panel.js";
import { ConfigContext, QUERY_KEY, QueryContext } from "./contexts/index.js";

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
			setQuery?.((currentQueries) => ({ ...currentQueries, [QUERY_KEY.EXPRESSION]: expression }));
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
					<MasterPanel expression={expression} onExpressionChanged={onExpressionChanged} {...data} />
				</Column>
				<Column size={{ sm: 12, md: 12, lg: 6 }}>
					<DetailedPanel expression={expression} {...data} />
				</Column>
			</Row>
		</Grid>
	);
};
