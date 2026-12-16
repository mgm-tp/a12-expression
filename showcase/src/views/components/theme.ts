// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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
