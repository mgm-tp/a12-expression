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
 * 1. Open-Source License – EUPL v1.2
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
 * THIS SOFTWARE IS PROVIDED “AS IS” AND WITHOUT WARRANTY OF ANY KIND,
 * WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NON-INFRINGEMENT, EXCEPT WHERE SUCH DISCLAIMERS ARE HELD TO BE
 * LEGALLY INVALID. SEE THE RESPECTIVE LICENSE TEXT FOR DETAILS.
 */

import * as React from "react";
import { useRouteMatch } from "react-router-dom";
import { StyleSheetManager, ThemeProvider } from "styled-components";

import { LocalizerContext } from "@com.mgmtp.a12.utils/utils-localization-react";
import { noop, WidgetsRoot, GlobalStyles, Container, shouldForwardProp } from "@com.mgmtp.a12.widgets/widgets-core";
import {
	type Locale,
	defaultDataFormats,
	defaultLocalizerFactory,
	defaultValueConversion
} from "@com.mgmtp.a12.utils/utils-localization";

import { useLocalStorage } from "../hooks/index.js";
import { defaultLocales } from "../../config/locale.js";
import { THEMES, THEME_KEY } from "../../config/theme.js";
import { PAGE_CONFIGS, type PageConfig } from "../../config/pages.js";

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
	theme: "Default",
	setTheme: noop,
	setLocale: noop,
	locale: defaultLocales[0]
});
ConfigContext.displayName = "ConfigContext";

export const ConfigContextProvider: React.FC<Container> = ({ children }) => {
	const [locale, setLocale] = useLocalStorage("locale", defaultLocales[0]);
	const [theme, setTheme] = useLocalStorage(THEME_KEY, "Default");

	const match = useRouteMatch<{ name: string }>({ path: "/:name" });
	const pageConfig = React.useMemo(
		// eslint-disable-next-line react-hooks/preserve-manual-memoization
		() => PAGE_CONFIGS.find(({ name }) => name === match?.params.name),
		[match?.params.name]
	);

	const configContextValue: ConfigContext.Type = React.useMemo(() => {
		return { theme, setTheme, locale, setLocale, pageConfig };
	}, [locale, pageConfig, setLocale, setTheme, theme]);

	const localizerContextValue: LocalizerContext.Type = React.useMemo(() => {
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
