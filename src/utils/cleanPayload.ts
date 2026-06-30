/**
 * Recursively removes null, undefined, empty strings, empty arrays, and zero values from an object
 * @param obj - The object to clean
 * @param removeZeros - Whether to remove zero values (default: true)
 * @returns Cleaned object with only meaningful values
 */
export function cleanPayload(obj: any, removeZeros: boolean = true): any {
    if (obj === null || obj === undefined) {
        return undefined;
    }

    if (Array.isArray(obj)) {
        const cleaned = obj
            .map(item => cleanPayload(item, removeZeros))
            .filter(item => item !== undefined && item !== null);
        return cleaned.length > 0 ? cleaned : undefined;
    }

    if (typeof obj === 'object') {
        const cleaned: any = {};
        let hasValues = false;

        for (const [key, value] of Object.entries(obj)) {
            const cleanedValue = cleanPayload(value, removeZeros);
            
            if (cleanedValue !== undefined && cleanedValue !== null) {
                // Check if it's an empty object
                if (typeof cleanedValue === 'object' && !Array.isArray(cleanedValue)) {
                    if (Object.keys(cleanedValue).length > 0) {
                        cleaned[key] = cleanedValue;
                        hasValues = true;
                    }
                } else {
                    cleaned[key] = cleanedValue;
                    hasValues = true;
                }
            }
        }

        return hasValues ? cleaned : undefined;
    }

    // For primitive values
    if (typeof obj === 'string' && obj.trim() === '') {
        return undefined;
    }

    if (removeZeros && typeof obj === 'number' && obj === 0) {
        return undefined;
    }

    return obj;
}

/**
 * Cleans the additionalInformation object from visa application payload
 * Removes empty/null values and only includes meaningful data
 */
export function cleanAdditionalInformation(additionalInfo: any): any {
    if (!additionalInfo || typeof additionalInfo !== 'object') {
        return undefined;
    }

    const cleaned: any = {};

    // Clean financialInformation - NEW STRUCTURE with sponsors and sourceOfFund
    if (additionalInfo.financialInformation) {
        const fin = additionalInfo.financialInformation;
        const cleanedFin: any = {};
        
        // Clean sponsors array
        if (fin.sponsors && Array.isArray(fin.sponsors) && fin.sponsors.length > 0) {
            const cleanedSponsors = fin.sponsors
                .map((sponsor: any) => {
                    if (!sponsor || typeof sponsor !== 'object') return null;
                    const cleanedSponsor: any = {};
                    if (sponsor.relation) cleanedSponsor.relation = sponsor.relation;
                    if (sponsor.employmentStatus) cleanedSponsor.employmentStatus = sponsor.employmentStatus;
                    // Also handle legacy field name for backward compatibility
                    if (sponsor.EmployymentStatusEnum && !sponsor.employmentStatus) cleanedSponsor.employmentStatus = sponsor.EmployymentStatusEnum;
                    if (sponsor.annualSalary !== undefined && sponsor.annualSalary !== null) {
                        cleanedSponsor.annualSalary = Number(sponsor.annualSalary) || 0;
                    }
                    if (sponsor.annualProfit !== undefined && sponsor.annualProfit !== null) {
                        cleanedSponsor.annualProfit = Number(sponsor.annualProfit) || 0;
                    }
                    return Object.keys(cleanedSponsor).length > 0 ? cleanedSponsor : null;
                })
                .filter((s: any) => s !== null);
            
            if (cleanedSponsors.length > 0) {
                cleanedFin.sponsors = cleanedSponsors;
            }
        }
        
        // Clean sourceOfFund object - API requires both bankBalance and educationLoanAmount
        if (fin.sourceOfFund && typeof fin.sourceOfFund === 'object') {
            const source = fin.sourceOfFund;
            const cleanedSource: any = {};
            
            if (source.sourceOfFund) cleanedSource.sourceOfFund = source.sourceOfFund;
            if (source.bankName && source.bankName.trim() !== '') cleanedSource.bankName = source.bankName;
            
            // Always include both fields (0 for unused one)
            cleanedSource.bankBalance = source.bankBalance !== undefined && source.bankBalance !== null 
                ? Number(source.bankBalance) || 0 
                : 0;
            cleanedSource.educationLoanAmount = source.educationLoanAmount !== undefined && source.educationLoanAmount !== null 
                ? Number(source.educationLoanAmount) || 0 
                : 0;
            
            cleanedFin.sourceOfFund = cleanedSource;
        } else {
            // If sourceOfFund doesn't exist, create default structure
            cleanedFin.sourceOfFund = {
                sourceOfFund: '',
                bankBalance: 0,
                educationLoanAmount: 0
            };
        }
        
        // FinancialInformation is REQUIRED by API - always include it
        // Ensure it has the required structure even if empty
        if (!cleanedFin.sponsors) {
            cleanedFin.sponsors = [];
        }
        if (!cleanedFin.sourceOfFund) {
            cleanedFin.sourceOfFund = {
                sourceOfFund: '',
                bankBalance: 0,
                educationLoanAmount: 0
            };
        }
        
        cleaned.financialInformation = cleanedFin;
    } else {
        // If financialInformation doesn't exist, create empty structure (API requires it)
        cleaned.financialInformation = {
            sponsors: [],
            sourceOfFund: {
                sourceOfFund: '',
                bankBalance: 0,
                educationLoanAmount: 0
        }
        };
    }

    // Clean generalInformation - ALWAYS include both fields as booleans
    if (additionalInfo.generalInformation) {
        const gen = additionalInfo.generalInformation;
        const cleanedGen: any = {};
        
        // Always include isFirstTimeInternationalTravaller as boolean
        if (gen.isFirstTimeInternationalTravaller !== undefined && gen.isFirstTimeInternationalTravaller !== null) {
            cleanedGen.isFirstTimeInternationalTravaller = Boolean(gen.isFirstTimeInternationalTravaller);
        } else {
            cleanedGen.isFirstTimeInternationalTravaller = false; // Default to false if not set
        }
        
        // Always include isVisaRejectedBefore as boolean
        if (gen.isVisaRejectedBefore !== undefined && gen.isVisaRejectedBefore !== null) {
            cleanedGen.isVisaRejectedBefore = Boolean(gen.isVisaRejectedBefore);
        } else {
            cleanedGen.isVisaRejectedBefore = false; // Default to false if not set
        }

            cleaned.generalInformation = cleanedGen;
    } else {
        // If generalInformation doesn't exist, create it with default values (API requires it)
        cleaned.generalInformation = {
            isFirstTimeInternationalTravaller: false,
            isVisaRejectedBefore: false
        };
    }

    // Clean relativesLivingAbroad
    if (additionalInfo.relativesLivingAbroad) {
        const rel = additionalInfo.relativesLivingAbroad;
        const cleanedRel: any = {};
        
        if (rel.isRelativesLivingAbroad !== undefined && rel.isRelativesLivingAbroad !== null) {
            cleanedRel.isRelativesLivingAbroad = rel.isRelativesLivingAbroad;
        }
        
        if (rel.relatives && Array.isArray(rel.relatives) && rel.relatives.length > 0) {
            const cleanedRelatives = rel.relatives
                .map((r: any) => {
                    const cleanedR: any = {};
                    if (r.familyRelation) cleanedR.familyRelation = r.familyRelation;
                    if (r.relativeStatus) cleanedR.relativeStatus = r.relativeStatus;
                    if (r.numberOfRelatives !== undefined && r.numberOfRelatives !== null) cleanedR.numberOfRelatives = r.numberOfRelatives;
                    if (r.yearsOfLiving !== undefined && r.yearsOfLiving !== null) cleanedR.yearsOfLiving = r.yearsOfLiving;
                    if (r.howMany !== undefined && r.howMany !== null) cleanedR.howMany = r.howMany;
                    return Object.keys(cleanedR).length > 0 ? cleanedR : null;
                })
                .filter((r: any) => r !== null);
            
            if (cleanedRelatives.length > 0) {
                cleanedRel.relatives = cleanedRelatives;
            }
        }

        if (Object.keys(cleanedRel).length > 0) {
            cleaned.relativesLivingAbroad = cleanedRel;
        }
    }


    // Clean travelHistory
    if (additionalInfo.travelHistory) {
        if (Array.isArray(additionalInfo.travelHistory) && additionalInfo.travelHistory.length > 0) {
            const cleanedTravels = additionalInfo.travelHistory
                .map((t: any) => {
                    const cleanedT: any = {};
                    
                    // Only include country if it has a value
                    if (t.country && t.country.trim && t.country.trim() !== '') {
                        cleanedT.country = t.country;
                    } else if (t.country && !t.country.trim) {
                        cleanedT.country = t.country;
                    }
                    
                    // Only include visaType if it has a value
                    if (t.visaType && t.visaType.trim && t.visaType.trim() !== '') {
                        cleanedT.visaType = t.visaType;
                    } else if (t.visaType && !t.visaType.trim) {
                        cleanedT.visaType = t.visaType;
                    }
                    
                    // Only include numeric fields if they have meaningful values (> 0)
                    if (t.totalApplications !== undefined && t.totalApplications !== null && t.totalApplications > 0) {
                        cleanedT.totalApplications = t.totalApplications;
                    }
                    if (t.totalApplication !== undefined && t.totalApplication !== null && t.totalApplication > 0) {
                        cleanedT.totalApplication = t.totalApplication;
                    }
                    if (t.accepted !== undefined && t.accepted !== null && t.accepted > 0) {
                        cleanedT.accepted = t.accepted;
                    }
                    if (t.rejected !== undefined && t.rejected !== null && t.rejected > 0) {
                        cleanedT.rejected = t.rejected;
                    }
                    if (t.refusal !== undefined && t.refusal !== null && t.refusal > 0) {
                        cleanedT.refusal = t.refusal;
                    }
                    
                    // Clean visaTypes array - only include entries with meaningful data
                    if (t.visaTypes && Array.isArray(t.visaTypes) && t.visaTypes.length > 0) {
                        const cleanedVisaTypes = t.visaTypes
                            .map((vt: any) => {
                                if (!vt || typeof vt !== 'object') return null;
                                
                                const cleanedVt: any = {};
                                let hasValue = false;
                                
                                // Check if visaType is a non-empty string
                                const visaTypeStr = typeof vt.visaType === 'string' ? vt.visaType.trim() : '';
                                if (visaTypeStr !== '') {
                                    cleanedVt.visaType = vt.visaType;
                                    hasValue = true;
                                }
                                
                                // Only include numeric fields if they have meaningful values (> 0)
                                if (vt.totalApplications !== undefined && vt.totalApplications !== null && vt.totalApplications > 0) {
                                    cleanedVt.totalApplications = vt.totalApplications;
                                    hasValue = true;
                                }
                                if (vt.accepted !== undefined && vt.accepted !== null && vt.accepted > 0) {
                                    cleanedVt.accepted = vt.accepted;
                                    hasValue = true;
                                }
                                if (vt.rejected !== undefined && vt.rejected !== null && vt.rejected > 0) {
                                    cleanedVt.rejected = vt.rejected;
                                    hasValue = true;
                                }
                                
                                // Only return visaType entry if it has at least one meaningful value
                                return hasValue ? cleanedVt : null;
                            })
                            .filter((vt: any) => vt !== null);
                        
                        // Only include visaTypes array if it has at least one valid entry
                        if (cleanedVisaTypes.length > 0) {
                            cleanedT.visaTypes = cleanedVisaTypes;
                        }
                    }
                    
                    // Only return the travel entry if it has at least one meaningful field
                    return Object.keys(cleanedT).length > 0 ? cleanedT : null;
                })
                .filter((t: any) => t !== null);
            
            if (cleanedTravels.length > 0) {
                cleaned.travelHistory = cleanedTravels;
            }
        } else if (typeof additionalInfo.travelHistory === 'object' && !Array.isArray(additionalInfo.travelHistory)) {
            const t = additionalInfo.travelHistory;
            const cleanedT: any = {};
            let hasValue = false;
            
            if (t.country && t.country.trim && t.country.trim() !== '') {
                cleanedT.country = t.country;
                hasValue = true;
            } else if (t.country && !t.country.trim) {
                cleanedT.country = t.country;
                hasValue = true;
            }
            
            if (t.visaTypes && Array.isArray(t.visaTypes) && t.visaTypes.length > 0) {
                const cleanedVisaTypes = t.visaTypes
                    .map((vt: any) => {
                        if (!vt || typeof vt !== 'object') return null;
                        
                        const cleanedVt: any = {};
                        let hasVtValue = false;
                        
                        // Check if visaType is a non-empty string
                        const visaTypeStr = typeof vt.visaType === 'string' ? vt.visaType.trim() : '';
                        if (visaTypeStr !== '') {
                            cleanedVt.visaType = vt.visaType;
                            hasVtValue = true;
                        }
                        
                        // Only include numeric fields if they have meaningful values (> 0)
                        if (vt.totalApplications !== undefined && vt.totalApplications !== null && vt.totalApplications > 0) {
                            cleanedVt.totalApplications = vt.totalApplications;
                            hasVtValue = true;
                        }
                        if (vt.accepted !== undefined && vt.accepted !== null && vt.accepted > 0) {
                            cleanedVt.accepted = vt.accepted;
                            hasVtValue = true;
                        }
                        if (vt.rejected !== undefined && vt.rejected !== null && vt.rejected > 0) {
                            cleanedVt.rejected = vt.rejected;
                            hasVtValue = true;
                        }
                        
                        // Only return visaType entry if it has at least one meaningful value
                        return hasVtValue ? cleanedVt : null;
                    })
                    .filter((vt: any) => vt !== null);
                
                // Only include visaTypes array if it has at least one valid entry
                if (cleanedVisaTypes.length > 0) {
                    cleanedT.visaTypes = cleanedVisaTypes;
                    hasValue = true;
                }
            }
            
            if (hasValue && Object.keys(cleanedT).length > 0) {
                cleaned.travelHistory = cleanedT;
            }
        }
    }

    // Clean travelPurpose
    if (additionalInfo.travelPurpose) {
        const tp = additionalInfo.travelPurpose;
        const cleanedTp: any = {};
        
        if (tp.travelPurpose) cleanedTp.travelPurpose = tp.travelPurpose;
        if (tp.travelPurposeDescription && tp.travelPurposeDescription.trim() !== '') {
            cleanedTp.travelPurposeDescription = tp.travelPurposeDescription;
        }

        if (Object.keys(cleanedTp).length > 0) {
            cleaned.travelPurpose = cleanedTp;
        }
    }

    // Clean academicBackground (for student)
    if (additionalInfo.academicBackground) {
        const acad = additionalInfo.academicBackground;
        const cleanedAcad: any = {};
        
        if (acad.educationLevel) cleanedAcad.educationLevel = acad.educationLevel;
        if (acad.graduationYear) cleanedAcad.graduationYear = acad.graduationYear;
        if (acad.gpa) cleanedAcad.gpa = acad.gpa;
        if (acad.percentage) cleanedAcad.percentage = acad.percentage;
        if (acad.hasStudyGap !== undefined && acad.hasStudyGap !== null) cleanedAcad.hasStudyGap = acad.hasStudyGap;
        if (acad.studyGapReason && acad.studyGapReason.trim() !== '') cleanedAcad.studyGapReason = acad.studyGapReason;
        if (acad.studyGapActivities && acad.studyGapActivities.trim() !== '') cleanedAcad.studyGapActivities = acad.studyGapActivities;

        if (Object.keys(cleanedAcad).length > 0) {
            cleaned.academicBackground = cleanedAcad;
        }
    }

    return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

