// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

const ERROR_LEVEL = "ERROR";

export function handleAsciidoctorErrors(memoryLogger) {
	const messages = memoryLogger.getMessages();
	for (const message of messages) {
		const severity = message.getSeverity();
		console.log(`${severity} ${message.getSourceLocation() || ""}: ${message.getText()}`);

		if (severity === ERROR_LEVEL) {
			process.exit(1);
		}
	}
}
