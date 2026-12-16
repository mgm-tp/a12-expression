// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import mapValues from "lodash/mapValues.js";
import LZString from "lz-string";
import * as React from "react";
import { useHistory, useLocation } from "react-router-dom";

import { noop, type Container } from "@com.mgmtp.a12.widgets/widgets-core";

import { ConfigContext } from "./config-context.js";

namespace QueryContext {
	export interface Type {
		query: Query;
		setQuery(callback: (queries: Query) => Query): void;
	}
}

type Query = Record<string, string | undefined>;

export const QueryContext = React.createContext<QueryContext.Type>({ query: {}, setQuery: noop });
QueryContext.displayName = "QueryContext";

export const QueryContextProvider: React.FC<Container> = ({ children }) => {
	const { search } = useLocation();

	const [query, _setQuery] = React.useState<Query>(() =>
		Array.from(new URLSearchParams(search).entries()).reduce((result, [key, value]) => {
			return { ...result, [key]: LZString.decompressFromEncodedURIComponent(value) };
		}, {})
	);

	const { pageConfig } = React.useContext(ConfigContext);
	const history = useHistory();

	const setQuery = React.useCallback(
		(callback: (queries: Query) => Query) => {
			let nextQuery: Query = {};

			_setQuery(currentQuery => (nextQuery = callback(currentQuery)));

			const compressedQuery = mapValues(nextQuery, (value = "") =>
				LZString.compressToEncodedURIComponent(value)
			);

			history.push({
				pathname: pageConfig?.name,
				search: new URLSearchParams(compressedQuery).toString()
			});
		},
		[history, pageConfig?.name]
	);

	return <QueryContext.Provider value={{ query, setQuery }}>{children}</QueryContext.Provider>;
};
