// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import Fs from "node:fs";
import Path from "node:path";

import { type IGeneratedCodeAccessor } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { GeneratedCodeAccessorFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";
import { type DocumentModel, DocumentServiceFactory } from "@com.mgmtp.a12.kernel/kernel-md-facade";

const RESOURCES_PATH = Path.join(
	import.meta.dirname,
	"..",
	"..",
	"..",
	"showcase",
	"resources",
	"models"
);

export function getDocumentModel(modelPath: string[]): DocumentModel {
	const json = Fs.readFileSync(Path.join(RESOURCES_PATH, ...modelPath) + ".json", "utf8");
	return new DocumentServiceFactory().getDocumentModelSerializer().deserialize(json);
}

export function getValidateProvider(fileName: string): IGeneratedCodeAccessor {
	const js = Fs.readFileSync(Path.join(RESOURCES_PATH, fileName) + ".validation.js", "utf8");
	return new GeneratedCodeAccessorFactory().createScriptAccessor(js);
}
