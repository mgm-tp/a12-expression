// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { Locale } from "@com.mgmtp.a12.utils/utils-localization";

export const defaultLocales: Locale[] = [
	{ language: "en", country: "US" },
	{ language: "en", country: "UK" },
	{ language: "de", country: "DE" }
];

export function isSameLocale(a: Locale, b: Locale): boolean {
	return Locale.toString(a) === Locale.toString(b);
}
