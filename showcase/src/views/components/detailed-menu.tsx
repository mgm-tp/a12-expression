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

import { type MenuItem, type Container, FlyoutMenu, ActionContentbox } from "@com.mgmtp.a12.widgets/widgets-core";

export enum ViewType {
	SYNTAX_TREE = "Syntax Tree",
	DOCUMENT_MODEL = "Document Model",
	DOCUMENT = "Document"
}

interface DetailedMenuProps extends Container {
	onSelectView(view: ViewType): void;
	selectedView: ViewType;
}

export const DetailedMenu: React.FC<DetailedMenuProps> = (props) => {
	const { onSelectView, selectedView } = props;

	const navItems: MenuItem[] = React.useMemo(
		() =>
			Object.values(ViewType).map((label) => ({
				label,
				selected: label === selectedView,
				onClick: () => onSelectView(label as ViewType)
			})),
		[onSelectView, selectedView]
	);

	return (
		<ActionContentbox
			navigation={<FlyoutMenu items={navItems} type="horizontal" useAs="tabNavigation" />}
			role="form"
			ariaLabel="Detail form"
			padding={24}
			headingElements={null}>
			{props.children}
		</ActionContentbox>
	);
};
