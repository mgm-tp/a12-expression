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

import { AstTree } from "./ast-tree.js";
import { type ModelData } from "../hooks/index.js";
import { DetailedMenu, ViewType } from "./detailed-menu.js";
import { DocumentModelTree } from "./document-model-tree.js";

interface DetailedPanelProps extends ModelData {
	expression: string;
}

export const DetailedPanel: React.FC<DetailedPanelProps> = ({ expression, document, documentModel }) => {
	const [detailedViewType, setDetailedViewType] = React.useState(ViewType.SYNTAX_TREE);

	return (
		<DetailedMenu selectedView={detailedViewType} onSelectView={setDetailedViewType}>
			{detailedViewType === ViewType.SYNTAX_TREE && <AstTree expression={expression} />}
			{detailedViewType === ViewType.DOCUMENT_MODEL && <DocumentModelTree model={documentModel} />}
			{detailedViewType === ViewType.DOCUMENT && <pre>{JSON.stringify(document, null, 2)}</pre>}
		</DetailedMenu>
	);
};
