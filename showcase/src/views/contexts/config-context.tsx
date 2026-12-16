// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import * as React from "react";
import { useRouteMatch } from "react-router-dom";
import { StyleSheetManager, ThemeProvider } from "styled-components";

import {
	type Locale,
	defaultDataFormats,
	defaultLocalizerFactory,
	defaultValueConversion
} from "@com.mgmtp.a12.utils/utils-localization";
import {
	LocalizerContext,
	type LocalizerContextProps
} from "@com.mgmtp.a12.utils/utils-localization-react";
import {
	noop,
	WidgetsRoot,
	GlobalStyles,
	type Container,
	shouldForwardProp
} from "@com.mgmtp.a12.widgets/widgets-core";

import { defaultLocales } from "../../config/locale.js";
import { PAGE_CONFIGS, type PageConfig } from "../../config/pages.js";
import { THEMES, THEME_KEY } from "../../config/theme.js";
import { useLocalStorage } from "../hooks/index.js";

namespace ConfigContext {
	export interface Type {
		theme: string;
		setTheme(theme: string): void;
		locale: Locale;
		setLocale(locale: Locale): void;
		pageConfig?: PageConfig;
	}
}

export const ConfigContext = React.createContext<ConfigContext.Type>({
	theme: "Base",
	setTheme: noop,
	setLocale: noop,
	locale: defaultLocales[0]
});
ConfigContext.displayName = "ConfigContext";

export const ConfigContextProvider: React.FC<Container> = ({ children }) => {
	const [locale, setLocale] = useLocalStorage("locale", defaultLocales[0]);
	const [storedTheme, setTheme] = useLocalStorage(THEME_KEY, "Base");
	const theme = storedTheme in THEMES ? storedTheme : "Base";

	const match = useRouteMatch<{ name: string }>({ path: "/:name" });
	const pageConfig = React.useMemo(
		() => PAGE_CONFIGS.find(({ name }) => name === match?.params.name),
		[match?.params]
	);

	const configContextValue: ConfigContext.Type = React.useMemo(() => {
		return { theme, setTheme, locale, setLocale, pageConfig };
	}, [locale, pageConfig, setLocale, setTheme, theme]);

	const localizerContextValue: LocalizerContextProps = React.useMemo(() => {
		const dataFormats = defaultDataFormats(locale);

		return {
			locale,
			dataFormats,
			conversion: defaultValueConversion(dataFormats),
			localizer: defaultLocalizerFactory({ locale, dataFormats })
		};
	}, [locale]);

	return (
		<ConfigContext.Provider value={configContextValue}>
			<LocalizerContext.Provider value={localizerContextValue}>
				<StyleSheetManager shouldForwardProp={shouldForwardProp}>
					<WidgetsRoot>
						<ThemeProvider theme={THEMES[theme]}>
							<GlobalStyles />
							{children}
						</ThemeProvider>
					</WidgetsRoot>
				</StyleSheetManager>
			</LocalizerContext.Provider>
		</ConfigContext.Provider>
	);
};

export const QUERY_KEY = {
	EXPRESSION: "exp"
};
