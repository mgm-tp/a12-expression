// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";

import { type DocumentModel } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	type BaseTreeTableColumnType,
	type BaseTreeTableNode
} from "@com.mgmtp.a12.widgets/widgets-core";

import { BaseTreeTable } from "./base-tree-table.js";

export const COLUMNS: BaseTreeTableColumnType[] = [
	{
		label: "Name",
		hierarchical: true,
		dataKey: "name",
		pinning: "left",
		width: 2
	},
	{ label: "Data Type", dataKey: "dataType" }
];

type NodeData = { name: string; dataType?: string };
type TreeNode = BaseTreeTableNode<NodeData>;

interface DocumentModelTreeProps {
	model: DocumentModel;
}

export const DocumentModelTree: React.FC<DocumentModelTreeProps> = props => {
	const root = useRoot(props.model);

	return <BaseTreeTable<NodeData> root={root} columns={COLUMNS} />;
};

function useRoot(model: DocumentModel) {
	return React.useMemo((): TreeNode => {
		const transformToTreeNode = (element: DocumentModel.Element): TreeNode => {
			const id = element.id;
			const name = element.name + (element.type === "Group" ? ` [${element.repeatability}]` : "");
			const dataType = element.type === "Group" ? "" : element.fieldType.type;
			const children =
				element.type === "Group" ? element.elements.map(transformToTreeNode) : undefined;

			return { id, data: { name, dataType }, children };
		};

		return transformToTreeNode(model.content.modelRoot);
	}, [model.content.modelRoot]);
}
