// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { getBaseTheme, type BaseThemeConfig } from "@com.mgmtp.a12.widgets/widgets-core";

export const THEMES: { [key: string]: BaseThemeConfig } = {
	Base: getBaseTheme(),
	"Base Flat": getBaseTheme({ spacing: { base: 16 } })
};

export const THEME_KEY = "theme";
