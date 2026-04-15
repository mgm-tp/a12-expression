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
import { KeyCode, KeyMod } from "monaco-editor";

import { ProgressIndicator } from "@com.mgmtp.a12.widgets/widgets-core";
import {
	AntlrCodeEditor,
	CommonTokensProvider,
	type LanguageConfiguration
} from "@com.mgmtp.a12.antlrcodeeditor/antlrcodeeditor-core";

import { theme } from "./theme.js";
import { ExpressionLexer, ExpressionParser } from "../../generated/index.js";

interface EditorProps {
	expression: string;
	onExpressionChanged: (expression: string) => void;
}

export const ExpressionEditor: React.FC<EditorProps> = (props) => {
	const { expression, onExpressionChanged } = props;
	const tokensProvider = React.useMemo(
		() =>
			new CommonTokensProvider({
				lexer: ExpressionLexer,
				parser: ExpressionParser,
				language: "expression",
				rootRuleName: "program"
			}),
		[]
	);

	const configuration: LanguageConfiguration = {
		brackets: [
			["{", "}"],
			["[", "]"],
			["(", ")"],
			['"', '"'],
			["'", "'"]
		],
		wordPattern: /(-?\d*\.\d\w*)|([^[({\])}:",;\s]+)/g
	};

	const codeCompletionShortcut = (): number => KeyMod.Shift | KeyCode.Space;

	const [errorMessages, setErrorMessages] = React.useState<string[] | null>(null);

	const handleEditorValidation = React.useCallback((markers: { message: string }[]) => {
		const messages = markers.map(({ message }) => message);
		setErrorMessages(() => (messages.length ? messages : null));
	}, []);

	const onValueSubmit = React.useCallback(
		(expression: string) => {
			if (!errorMessages?.length) {
				onExpressionChanged(expression);
			}
		},
		[errorMessages?.length, onExpressionChanged]
	);

	return (
		<AntlrCodeEditor
			tokensProvider={tokensProvider}
			languageConfiguration={configuration}
			customTheme={theme}
			onValidate={handleEditorValidation}
			value={expression}
			onValueSubmit={onValueSubmit}
			uiConfig={{ height: "100%" }}
			loading={<ProgressIndicator size="big" />}
			delayFetchExternalErrors={2000}
			codeCompletionShortcut={codeCompletionShortcut}
		/>
	);
};
