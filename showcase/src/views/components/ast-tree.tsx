// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import hash from "object-hash";
import * as React from "react";

import { Expression, ExpressionBuilder } from "@com.mgmtp.a12.expression/expression-core";
import {
	type BaseTreeTableColumnType,
	type BaseTreeTableNode
} from "@com.mgmtp.a12.widgets/widgets-core";

import { BaseTreeTable } from "./base-tree-table.js";

export const COLUMNS: BaseTreeTableColumnType[] = [
	{
		label: "Node Type",
		hierarchical: true,
		dataKey: "type",
		pinning: "left",
		width: 2
	},
	{ label: "Name", dataKey: "name" },
	{ label: "Value", dataKey: "value" },
	{ label: "Operator", dataKey: "operator" }
];

type NodeData = { type: string; name?: string; value?: string; operator?: string };
type TreeNode = BaseTreeTableNode<NodeData>;

interface AstTreeProps {
	expression: string;
}

export const AstTree: React.FC<AstTreeProps> = props => {
	const root = useRoot(props.expression);

	return <BaseTreeTable<NodeData> root={root} columns={COLUMNS} />;
};

function useRoot(input: string) {
	const getName = React.useCallback((rawNode: Expression.ChildNode | Expression.TextNode) => {
		if (Expression.TokenNode.isAssignableFrom(rawNode)) {
			return rawNode.name === Expression.TokenNodeType.NEW_LINE ? "New Line" : "New Paragraph";
		}

		if (Expression.StringNode.isAssignableFrom(rawNode)) {
			return `"${rawNode.content}"`;
		}

		if (
			Expression.GroupNode.isAssignableFrom(rawNode) ||
			Expression.CaseNode.isAssignableFrom(rawNode) ||
			Expression.FieldNode.isAssignableFrom(rawNode)
		) {
			return rawNode.name as string;
		}

		if (Expression.TextNode.isAssignableFrom(rawNode)) {
			return rawNode.text;
		}

		return undefined;
	}, []);

	const getValue = React.useCallback((rawNode: Expression.ChildNode | Expression.TextNode) => {
		if (Expression.CaseNode.isAssignableFrom(rawNode)) {
			return rawNode.content ? String(rawNode.content) : "";
		}

		return undefined;
	}, []);

	return React.useMemo((): TreeNode => {
		const transformToTreeNode = (
			expressionNode: Expression.ChildNode | Expression.TextNode,
			nodeIndex: number,
			parentId: string
		): TreeNode => {
			const id = hash({ expressionNode, nodeIndex, parentId }).slice(0, 6);
			const data: NodeData = {
				value: getValue(expressionNode),
				name: getName(expressionNode),
				type: expressionNode.type[0].toUpperCase() + expressionNode.type.slice(1),
				operator:
					expressionNode.type === "case" ? expressionNode.operation.replace(/_/g, " ") : undefined
			};

			const children =
				Expression.MultilingualTextNode.isAssignableFrom(expressionNode) ||
				Expression.GroupNode.isAssignableFrom(expressionNode) ||
				Expression.CaseNode.isAssignableFrom(expressionNode)
					? expressionNode.children.map((child, childIndex) =>
							transformToTreeNode(child, childIndex, id)
						)
					: undefined;

			return { id, data, children };
		};

		const root: BaseTreeTableNode<NodeData> = { id: "ROOT", data: { type: "Root" } };
		try {
			const expressionResult = ExpressionBuilder.build(input);
			return {
				...root,
				children: expressionResult.children.map((child, childIndex) =>
					transformToTreeNode(child, childIndex, root.id)
				)
			};
		} catch (error) {
			console.error(error);
			return root;
		}
	}, [getName, getValue, input]);
}
