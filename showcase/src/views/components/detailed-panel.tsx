// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";

import { type ModelData } from "../hooks/index.js";

import { AstTree } from "./ast-tree.js";
import { DetailedMenu, ViewType } from "./detailed-menu.js";
import { DocumentModelTree } from "./document-model-tree.js";

interface DetailedPanelProps extends ModelData {
	expression: string;
}

export const DetailedPanel: React.FC<DetailedPanelProps> = ({
	expression,
	document,
	documentModel
}) => {
	const [detailedViewType, setDetailedViewType] = React.useState(ViewType.SYNTAX_TREE);

	return (
		<DetailedMenu selectedView={detailedViewType} onSelectView={setDetailedViewType}>
			{detailedViewType === ViewType.SYNTAX_TREE && <AstTree expression={expression} />}
			{detailedViewType === ViewType.DOCUMENT_MODEL && <DocumentModelTree model={documentModel} />}
			{detailedViewType === ViewType.DOCUMENT && <pre>{JSON.stringify(document, null, 2)}</pre>}
		</DetailedMenu>
	);
};
