// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { KeyCode, KeyMod } from "monaco-editor";
import * as React from "react";

import {
	AntlrCodeEditor,
	CommonTokensProvider,
	type LanguageConfiguration
} from "@com.mgmtp.a12.antlrcodeeditor/antlrcodeeditor-core";
import { ProgressIndicator } from "@com.mgmtp.a12.widgets/widgets-core";

import { ExpressionLexer, ExpressionParser } from "../../generated/index.js";

import { theme } from "./theme.js";

interface EditorProps {
	expression: string;
	onExpressionChanged: (expression: string) => void;
}

export const ExpressionEditor: React.FC<EditorProps> = props => {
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
