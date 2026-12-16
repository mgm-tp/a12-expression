// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

import { type PageConfig } from "../pages.js";

export const PersonConfig: PageConfig = {
	title: "Person",
	name: "person",
	modelPath: "person/DomainPerson",
	initialExpression: `
kontext(Person) {
    kontext(PersonalData) {
        [ FirstName ] " "
        [ LastName ]
        
        " **("
            case [ Gender ] = "MALE" { (en: "men", de: "männer") }
            case [ Gender ] != "MALE" { (en: "women", en_US: "women (US)", de: "frauen") }
		")**"


		"Married: " [ married ]
    }
    
    "Education: "
    kontext(Education, delimiter = ", ") {
        [Major] " (" [SchoolName] ")" 
    }
}`.trim()
};
