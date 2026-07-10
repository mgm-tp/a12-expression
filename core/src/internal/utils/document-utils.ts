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

import { type FieldInstanceValue, type GroupInstance } from "@com.mgmtp.a12.kernel/kernel-md-facade";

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
		value: ReadonlyArray<GroupInstance | undefined> | Readonly<GroupInstance> | FieldInstanceValue | undefined,
		oldValue?: FieldInstanceValue | object
	): boolean {
		if (value instanceof Date && oldValue instanceof Date) {
			return value.getTime() === oldValue.getTime();
		}
		return normalizeComparableValue(value) === normalizeComparableValue(oldValue);
	}

	function normalizeComparableValue(
		value: ReadonlyArray<GroupInstance | undefined> | Readonly<GroupInstance> | FieldInstanceValue | object | undefined
	) {
		return value === "" ? null : value;
	}

	export function isArray(
		array: object | FieldInstanceValue | undefined
	): array is ReadonlyArray<GroupInstance | undefined> {
		return array instanceof Array;
	}
}
