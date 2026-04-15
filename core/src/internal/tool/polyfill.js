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

/**
 * To fill the gap between JS generated code by TS compiler and
 * the runtime inside {@link https://docs.oracle.com/javase/8/docs/api/javax/script/ScriptEngine.html}
 */

/*
 * ===== BEGIN THIRD-PARTY SOURCE: setprototypeof
 * https://github.com/wesleytodd/setprototypeof/blob/v1.2.0/index.js
 * Copyright (c) Wes Todd
 * Licensed under the ISC License.
 * Modified by mgm technology partners on 2022-12-05.
 * - Wrapped the implementation in an IIFE that sets Object.setPrototypeOf.
 * - Changed behavior from exporting the function to globally polyfilling it.
 */

Object.setPrototypeOf = (function () {
	return { __proto__: [] } instanceof Array ? setProtoOf : mixinProperties;

	function setProtoOf(obj, proto) {
		obj.__proto__ = proto;
		return obj;
	}

	function mixinProperties(obj, proto) {
		for (const prop in proto) {
			if (!Object.prototype.hasOwnProperty.call(obj, prop)) {
				obj[prop] = proto[prop];
			}
		}
		return obj;
	}
})();

// ===== END THIRD-PARTY SOURCE =====
