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
import { useHistory } from "react-router-dom";

import { Locale } from "@com.mgmtp.a12.utils/utils-localization";
import {
	Icon,
	List,
	type MenuItem,
	FlyoutMenu,
	PopUpMenu,
	HeaderTrigger,
	ApplicationHeader,
	ApplicationFrame
} from "@com.mgmtp.a12.widgets/widgets-core";

import { THEMES } from "../config/theme.js";
import { LiveEditor } from "./live-editor.js";
import { PAGE_CONFIGS } from "../config/pages.js";
import { defaultLocales, isSameLocale } from "../config/locale.js";
import { ConfigContext, QUERY_KEY, QueryContext } from "./contexts/index.js";

declare const __VERSION__: string;

export const Application: React.ComponentType = () => {
	const history = useHistory();
	const { pageConfig } = React.useContext(ConfigContext);
	const { setQuery } = React.useContext(QueryContext);

	const menuItems: MenuItem[] = React.useMemo(() => {
		return PAGE_CONFIGS.map((page) => ({
			label: page.title ?? page.name,
			onClick: () => {
				setQuery?.((currentQueries) => ({ ...currentQueries, [QUERY_KEY.EXPRESSION]: undefined }));
				history.push(page.name);
			},
			selected: page === pageConfig
		}));
	}, [history, pageConfig, setQuery]);

	return (
		<ApplicationFrame
			main={
				<>
					<ApplicationHeader leftSlots={<div>Expression Showcase</div>} rightSlots={<Settings />} />
					<FlyoutMenu type="horizontal" items={menuItems} />
				</>
			}
			content={pageConfig ? <LiveEditor key={pageConfig.name} /> : null}
		/>
	);
};

function Settings() {
	return (
		<PopUpMenu triggerElement={<HeaderTrigger graphic="settings" text={__VERSION__} meta="keyboard_arrow_down" />}>
			<List>
				<List.SubHeader fill>Theme</List.SubHeader>
				{Object.keys(THEMES).map((theme) => (
					<ThemeItem key={theme} theme={theme} />
				))}

				<List.SubHeader fill>Locale</List.SubHeader>
				{defaultLocales.map((locale) => (
					<LocaleItem key={Locale.toString(locale)} locale={locale} />
				))}
			</List>
		</PopUpMenu>
	);
}

const ThemeItem: React.FC<{ theme: string }> = React.memo(function ThemeItem({ theme }) {
	const { theme: currentTheme, setTheme } = React.useContext(ConfigContext);
	const onClick = React.useCallback(() => setTheme(theme), [setTheme, theme]);

	return <List.Item text={theme} onClick={onClick} meta={theme === currentTheme ? <Icon>check</Icon> : undefined} />;
});

const LocaleItem: React.FC<{ locale: Locale }> = (props) => {
	const { locale } = props;
	const { setLocale, locale: currentLocale } = React.useContext(ConfigContext);

	const text = React.useMemo(() => Locale.toString(locale), [locale]);
	const onClick = React.useCallback(() => setLocale(locale), [locale, setLocale]);
	const meta = React.useMemo(
		() => (isSameLocale(locale, currentLocale) ? <Icon>check</Icon> : undefined),
		[currentLocale, locale]
	);

	return <List.Item key={text} text={text} meta={meta} onClick={onClick} />;
};
