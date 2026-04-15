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

import { type IStandaloneThemeData } from "@com.mgmtp.a12.antlrcodeeditor/antlrcodeeditor-core";

export const theme: IStandaloneThemeData = {
	base: "vs",
	inherit: true,
	rules: [
		{
			token: "qstring.expression",
			foreground: "3e8239"
		},
		{
			token: "newparagraph.expression",
			foreground: "0000ff"
		},
		{
			token: "newline.expression",
			foreground: "0000ff"
		},
		{
			token: "operator.expression",
			foreground: "070707"
		},
		{
			token: "case.expression",
			foreground: "1232ac"
		},
		{
			token: "group.expression",
			foreground: "1232ac"
		},
		{
			token: "digit.expression",
			foreground: "7b1e8e"
		},
		{
			token: "char.expression",
			foreground: "7b1e8e"
		},
		{
			token: "dash.expression",
			foreground: "7b1e8e"
		},
		{
			token: "underscore.expression",
			foreground: "0000ff"
		},
		{
			token: "colon.expression",
			foreground: "0000ff"
		},
		{
			token: "comma.expression",
			foreground: "0000ff"
		},
		{
			token: "open_bracket.expression",
			foreground: "070707"
		},
		{
			token: "close_bracket.expression",
			foreground: "070707"
		},
		{
			token: "open_curly.expression",
			foreground: "070707"
		},
		{
			token: "close_curly.expression",
			foreground: "070707"
		},
		{
			token: "open_square.expression",
			foreground: "070707"
		},
		{
			token: "close_square.expression",
			foreground: "070707"
		},
		{
			token: "pipe.expression",
			foreground: "0000ff"
		},
		{
			token: "skipped_whitespace.expression",
			foreground: "0000ff"
		},
		{
			token: "invalid.expression",
			foreground: "0000ff"
		},
		{
			token: "UNNAMED.expression",
			foreground: "000000"
		}
	],
	colors: {}
};
