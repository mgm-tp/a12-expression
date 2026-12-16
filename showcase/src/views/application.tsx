// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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

import { defaultLocales, isSameLocale } from "../config/locale.js";
import { PAGE_CONFIGS } from "../config/pages.js";
import { THEMES } from "../config/theme.js";

import { ConfigContext, QUERY_KEY, QueryContext } from "./contexts/index.js";
import { LiveEditor } from "./live-editor.js";

declare const __VERSION__: string;

export const Application: React.ComponentType = () => {
	const history = useHistory();
	const { pageConfig } = React.useContext(ConfigContext);
	const { setQuery } = React.useContext(QueryContext);

	const menuItems: MenuItem[] = React.useMemo(() => {
		return PAGE_CONFIGS.map(page => ({
			label: page.title ?? page.name,
			onClick: () => {
				setQuery?.(currentQueries => ({ ...currentQueries, [QUERY_KEY.EXPRESSION]: undefined }));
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
		<PopUpMenu
			triggerElement={
				<HeaderTrigger graphic="settings" text={__VERSION__} meta="keyboard_arrow_down" />
			}
		>
			<List>
				<List.SubHeader fill>Theme</List.SubHeader>
				{Object.keys(THEMES).map(theme => (
					<ThemeItem key={theme} theme={theme} />
				))}

				<List.SubHeader fill>Locale</List.SubHeader>
				{defaultLocales.map(locale => (
					<LocaleItem key={Locale.toString(locale)} locale={locale} />
				))}
			</List>
		</PopUpMenu>
	);
}

const ThemeItem: React.FC<{ theme: string }> = React.memo(function ThemeItem({ theme }) {
	const { theme: currentTheme, setTheme } = React.useContext(ConfigContext);
	const onClick = React.useCallback(() => setTheme(theme), [setTheme, theme]);

	return (
		<List.Item
			text={theme}
			onClick={onClick}
			meta={theme === currentTheme ? <Icon>check</Icon> : undefined}
		/>
	);
});

const LocaleItem: React.FC<{ locale: Locale }> = props => {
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
