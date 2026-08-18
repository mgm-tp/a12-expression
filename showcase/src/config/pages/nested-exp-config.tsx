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

import { type PageConfig } from "../pages.js";

export const NestedExpConfig: PageConfig = {
	title: "Nested",
	name: "Nested",
	modelPath: "nested/NestedExp",
	initialExpression: `
kontext(exp){
     case [StringField] ="Test" { 
        case [BooleanField] = "true" {"Test is true,    "}
        case [BooleanField] != "true" {"Test is false,   "}
        case [ConfirmField] = "true" {"Test is confirmed,    "}
        case [ConfirmField] != "true" {"Test is not confirmed,   "}
        case [NumberField] = "12" {"Test is 12,    "}
        case [NumberField] != "12" {"Test is not 12,   "}
    }
    case [StringField] !="Test" { 
        case [BooleanField] = "true" {"Not Test, but BooleanField is true,    "}
        case [BooleanField] != "true" {"Not Test, but BooleanField is false,   "}
        case [ConfirmField] = "true" {"Not Test, but ConfirmField is confirmed,    "}
        case [ConfirmField] != "true" {"Not Test, but ConfirmField is not confirmed,   "}
        case [NumberField] = "12" {"Not Test, but NumberField is 12,    "}
        case [NumberField] != "12" {"Not Test, but NumberField is not 12,   "}
    }
    case [NumberField] ="42" {
      case [StringField] ="Test42" {"Yes, Test42 is 42."}
      case [StringField] !="Test42" {"Yes, Test42 is not 42."}
    }

    " "

   "and outside: String is " [StringField] ", "
        case [BooleanField] = "true" {"BooleanField is true,   "}
        case [BooleanField] != "true" {"BooleanField is false,   "}
        case [ConfirmField] = "true" {"ConfirmField is confirmed,    "}
        case [ConfirmField] != "true" {"ConfirmField is not confirmed,   "}
        case [NumberField] = "12" {"NumberField is 12,    "}
        case [NumberField] != "12" {"NumberField is not 12,   "}
}
`.trim()
};

export const ContractCoverageCategoryConfig: PageConfig = {
	title: "Coverage Category",
	name: "CoverageCategory",
	modelPath: "nested/ContractCoverageCategory",
	initialExpression: `
kontext(target) {
    kontext(CoverageCategory) {
        case[SmallFleetsProduct]="false" {
            "SmallFleetsProduct = false"
            
            kontext(Standard){
                kontext(CoverageModule) {
                    kontext(ComprehensiveAccident){
                        case[ComprehensiveAccidentIncluded]="true" {
                            "ComprehensiveAccidentIncluded: " [ComprehensiveAccidentIncluded]
                            
                        }
                    }
                    kontext(PartialAccident){
                        case[PartialAccidentIncluded]="true" {
                            "PartialAccidentIncluded: " [PartialAccidentIncluded]
                            
                        }
                    }
                    kontext(Gap){
                        case[GapIncluded]="true" {
                            "GapIncluded: " [GapIncluded]
                            
                        }
                    }
                    kontext(VehicleProtectionCertificate){
                        case[VehicleProtectionCertificateIncluded]="true" {
                            "VehicleProtectionCertificateIncluded: " [VehicleProtectionCertificateIncluded]
                            
                        }
                    }
                    kontext(BodilyInjury){
                        case[BodilyInjuryIncluded]="true" {
                            "BodilyInjuryIncluded: " [BodilyInjuryIncluded]
                            
                        }
                    }
                    kontext(BrakeBreakageOperationalDamage){
                        case[BrakeBreakageOperationalDamageIncluded]="true" {
                            "BrakeBreakageOperationalDamageIncluded: " [BrakeBreakageOperationalDamageIncluded]
                            
                        }
                    }
                    kontext(DriverProtection){
                        case[DriverProtectionIncluded]="true" {
                            "DriverProtectionIncluded: " [DriverProtectionIncluded]
                            
                        }
                    }
                    kontext(LegalProtectionFleetManagers){
                        case[LegalProtectionFleetManagersIncluded]="true" {
                            "LegalProtectionFleetManagersIncluded: " [LegalProtectionFleetManagersIncluded]
                            
                        }
                    }
                }
            }
        }
    }
}`.trim()
};

export const NestedExpConfigs = [NestedExpConfig, ContractCoverageCategoryConfig];
