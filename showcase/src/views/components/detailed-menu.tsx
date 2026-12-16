// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";

import {
	type MenuItem,
	type Container,
	FlyoutMenu,
	ActionContentbox
} from "@com.mgmtp.a12.widgets/widgets-core";

export enum ViewType {
	SYNTAX_TREE = "Syntax Tree",
	DOCUMENT_MODEL = "Document Model",
	DOCUMENT = "Document"
}

interface DetailedMenuProps extends Container {
	onSelectView(view: ViewType): void;
	selectedView: ViewType;
}

export const DetailedMenu: React.FC<DetailedMenuProps> = props => {
	const { onSelectView, selectedView } = props;

	const navItems: MenuItem[] = React.useMemo(
		() =>
			Object.values(ViewType).map(label => ({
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
			headingElements={null}
		>
			{props.children}
		</ActionContentbox>
	);
};
