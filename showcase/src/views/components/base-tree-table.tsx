// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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
				setCollapsedNodes(currentCollapsedNodes => ({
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
