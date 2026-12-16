// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import {
	type FieldInstanceValue,
	type GroupInstance
} from "@com.mgmtp.a12.kernel/kernel-md-facade";

/** @internal */
export namespace DocumentUtils {
	export function isFieldInstanceValue(
		element: GroupInstance | FieldInstanceValue | object | undefined
	): element is FieldInstanceValue {
		return (
			element === null ||
			typeof element === "string" ||
			typeof element === "number" ||
			typeof element === "boolean" ||
			element instanceof Date ||
			Array.isArray(element) // TODO: Enhance type check to allow only Date[]
		);
	}

	export function isValueEqual(
		value:
			| ReadonlyArray<GroupInstance | undefined>
			| Readonly<GroupInstance>
			| FieldInstanceValue
			| undefined,
		oldValue?: FieldInstanceValue | object
	): boolean {
		if (value instanceof Date && oldValue instanceof Date) {
			return value.getTime() === oldValue.getTime();
		}
		return normalizeComparableValue(value) === normalizeComparableValue(oldValue);
	}

	function normalizeComparableValue(
		value:
			| ReadonlyArray<GroupInstance | undefined>
			| Readonly<GroupInstance>
			| FieldInstanceValue
			| object
			| undefined
	) {
		return value === "" ? null : value;
	}

	export function isArray(
		array: object | FieldInstanceValue | undefined
	): array is ReadonlyArray<GroupInstance | undefined> {
		return array instanceof Array;
	}
}
