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
import LZString from "lz-string";
import mapValues from "lodash/mapValues.js";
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

			_setQuery((currentQuery) => (nextQuery = callback(currentQuery)));

			const compressedQuery = mapValues(nextQuery, (value = "") => LZString.compressToEncodedURIComponent(value));

			history.push({
				pathname: pageConfig?.name,
				search: new URLSearchParams(compressedQuery).toString()
			});
		},
		[history, pageConfig?.name]
	);

	return <QueryContext.Provider value={{ query, setQuery }}>{children}</QueryContext.Provider>;
};
