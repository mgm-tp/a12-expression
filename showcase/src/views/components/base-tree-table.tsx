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

import React from "react";

import {
	TreeTable,
	type BaseTreeTableColumnType,
	type BaseTreeTableNode,
	type TreeTableRowEventHandlers,
	type TreeTableRowStyling
} from "@com.mgmtp.a12.widgets/widgets-core";

interface BaseTreeTable<NodeData> {
	root: BaseTreeTableNode<NodeData>;
	columns: BaseTreeTableColumnType<BaseTreeTableNode<NodeData>>[];
}

export function BaseTreeTable<NodeData>(props: BaseTreeTable<NodeData>) {
	const { root, columns } = props;
	const [collapsedNodes, setCollapsedNodes] = React.useState<{ [key: number]: boolean }>({});

	const rowEventHandlers: TreeTableRowEventHandlers = React.useCallback(({ row }) => {
		return {
			onArrowClick() {
				setCollapsedNodes((currentCollapsedNodes) => ({
					...currentCollapsedNodes,
					[row.id]: !currentCollapsedNodes[row.id]
				}));
			}
		};
	}, []);

	const rowStyling: TreeTableRowStyling = React.useCallback(
		({ row }) => {
			const node = getNodeById(row.id, root);

			return {
				collapsed: node?.children ? !!collapsedNodes[row.id] : undefined
			};
		},
		[collapsedNodes, root]
	);

	if (!root.children) {
		return null;
	}

	return (
		<TreeTable
			style={{ width: "100%" }}
			root={root}
			columns={columns}
			rowEventHandlers={rowEventHandlers}
			rowStyling={rowStyling}
		/>
	);
}

function getNodeById(id: string, node: BaseTreeTableNode): BaseTreeTableNode | undefined {
	if (node.id === id) {
		return node;
	}

	for (const child of node.children ?? []) {
		const childNode = getNodeById(id, child);
		if (childNode) {
			return childNode;
		}
	}

	return undefined;
}
