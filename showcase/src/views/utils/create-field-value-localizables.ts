// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { ModelPath } from "@com.mgmtp.a12.base/base-model-api";
import {
	type DocumentModel,
	type FieldInstanceValue
} from "@com.mgmtp.a12.kernel/kernel-md-facade";
import {
	type Localizable,
	type LocalizableArgs,
	type LocalizationTreeMap,
	type LocalizedModelText,
	localizableFromLocalizationTreeMap,
	localizableFromModel,
	localizableKeyFromSegments
} from "@com.mgmtp.a12.utils/utils-localization";

import { createDocumentModelService } from "./document-model-service.js";
import { RESOURCE_KEYS, de, en } from "./keys.js";

export function createFieldValueLocalizables(
	value: FieldInstanceValue | object,
	path: ModelPath,
	documentModel: DocumentModel
): Localizable[] {
	const element = createDocumentModelService(documentModel).getByPath(path);

	if (element.type === "Group") {
		throw new Error(`${ModelPath.toString(path)} is a group and groups cannot be localized!`);
	}

	if (element.fieldType.type === "BooleanType") {
		return [createResourceLocalizable(value ? RESOURCE_KEYS.true : RESOURCE_KEYS.false)];
	}

	if (element.fieldType.type === "ConfirmType") {
		return [createResourceLocalizable(value ? RESOURCE_KEYS.true : RESOURCE_KEYS.null)];
	}

	if (element.fieldType.type === "EnumerationType") {
		const localizables: Localizable[] = [];

		if (typeof value === "string") {
			const keys = [
				"documentModel",
				documentModel.header.id,
				...path.map(e => e.elementName),
				value
			];
			const enumValue = element.fieldType.values.find(val => val.value === value);

			if (enumValue?.label) {
				localizables.push(createTextsLocalizable(keys, enumValue.label));
			}

			localizables.push(createSingleTextLocalizable(keys, value));
		}

		return localizables;
	}

	throw new Error("Only enumeration, boolean and confirm values can be localized");
}

export function createResourceLocalizable(
	resourceKey: string,
	args?: LocalizableArgs
): Localizable {
	return localizableFromLocalizationTreeMap(resourceKey, DEFAULT_RESOURCES, args);
}
export function createTextsLocalizable(
	keys: string[],
	texts: LocalizedModelText | undefined
): Localizable {
	return localizableFromModel(localizableKeyFromSegments(keys), texts);
}

export function createSingleTextLocalizable(keys: string[], text: string): Localizable {
	const texts: LocalizedModelText = Object.keys(DEFAULT_RESOURCES).map(locale => ({
		locale,
		text
	}));

	return createTextsLocalizable(keys, texts);
}

const DEFAULT_RESOURCES: LocalizationTreeMap = { en, de };
