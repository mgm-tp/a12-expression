// SPDX-License-Identifier: EUPL-1.2 OR LicenseRef-commercial
// Copyright (c) 2012-2026 mgm technology partners GmbH
// See LICENSE file for details. For commercial licensing: a12-license@mgm-tp.com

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
