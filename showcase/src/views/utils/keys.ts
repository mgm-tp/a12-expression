// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { initializeKeys } from "@com.mgmtp.a12.utils/utils-localization";

export const RESOURCE_KEYS = {
	true: "",
	false: "",
	null: ""
};

initializeKeys(RESOURCE_KEYS);

export const de: typeof RESOURCE_KEYS = {
	true: "ja",
	false: "nein",
	null: "keine Angabe"
};

export const en: typeof RESOURCE_KEYS = {
	true: "yes",
	false: "no",
	null: "no statement"
};
