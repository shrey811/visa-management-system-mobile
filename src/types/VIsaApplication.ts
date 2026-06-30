// types/visa-application.ts

export interface VisaApplicationLatestProgress {
    exists: boolean;
    stage: string;
}

export interface VisaApplicationLatestProgressResponse {
    statusCode: number;
    timestamp: string;
    message: string;
    data: VisaApplicationLatestProgress;
}

export interface VisaApplicationtStateType {
    visaApplicationtDataLoading: boolean;
    visaApplicationListData: VisaApplicationFormState[];
    formData: VisaApplicationFormState;
    latestProgressLoading: boolean;
    latestProgressData: VisaApplicationLatestProgressResponse | null;
    latestProgressError: string | null;
}

export interface VisaApplicationFormState {
    origin: any;
    destination: any;
    visaType: any;
    bilateralVisaRuleId: any;
    travelerForm?: TravelerVisaFormState;
    studentForm?: StudentVisaFormState;
}

export interface TravelerVisaFormState {
    visaType: string;

    applicantInformations: {
        firstName: string;
        middleName?: string;
        lastName: string;
        dateOfBirth: string;
    }[];
    myApplicantInformation: {
      
        firstName: string,
        nationality: string;
        middleName: string,
        lastName: string,
        dateOfBirth: string
    },
    passportInformations: {
        passportNumber: string;
        nationality: string;
        countryOfBirth: string;
        placeOfBirth: string;
        passportExpiryDate: string;
        passport: string;
    }[];
    myPassportInformation: {
        passportNumber: string;
        nationality: string;
        countryOfBirth: string;
        placeOfBirth: string;
        passportExpiryDate: string;
        passport: string;
    };
    completenessScore: number;
    totalFeesPaid: number;

    travelEmail: string;
    travelDateMode: 'EXACT' | 'ESTIMATE';
    travelPlanEstimate?: string;
    travelDate: string;

    additionalInformation: {
        financialInformation: {
            sponsors: {
                relation: string;
            employmentStatus: string;
                annualSalary: number;
                annualProfit: number;
            }[];
            sourceOfFund: {
                sourceOfFund: string;
                bankName?: string;
                bankBalance?: number;
                educationLoanAmount?: number;
        };
        };


        relativesLivingAbroad: {
            isRelativesLivingAbroad: boolean;
            relatives: {
                familyRelation: string;
                numberOfRelatives: number;
                relativeStatus: string;
                yearsOfLiving: number;
            }[];
        };

        generalInformation: {
            isFirstTimeInternationalTravaller: boolean;
            isVisaRejectedBefore: boolean;
        };

        travelHistory?: {
            country: string;
            visaTypes: {
                visaType: string;
                totalApplications: number;
                accepted: number;
                rejected: number;
            }[];
        };
        travelPurpose: {
            travelPurpose: string,
            travelPurposeDescription: string
        }
    };
}


export interface StudentVisaFormState {
    passport: string;
    citizenship: string;
    letterOfRecommendation: string;
    englishProficiencyCertificate: string;
    cvBioData: string;
    gapLetterWorkExperience: string;
    salaryCertificate: string;
    policeClearanceCertificate: string;
    medicalReport: string;
    visaType: string;

    applicantInformations: {
        firstName: string;
        middleName: string;
        lastName: string;
        dateOfBirth: string;
    };

    passportInformation: {
        passportNumber: string;
        nationality: string;
        countryOfBirth: string;
        placeOfBirth: string;
        passportExpiryDate: string;
    };

    degreeRequirement: {
        degreeEmail: string;
        degreeType: string;
        intakeTerm: string;
        englishTest: string;
        overallScore: number;
        appitudeTest?: string;
        appitudeScore?: number;
    };

    collegeInformations: {
        interestedState: string;
        interestedCollege: string;
        interestedUniversity: string;
        interestedCourse: string;
    }[];

    completenessScore: number;
    totalFeesPaid: number;

    additionalInformation: {
        financialInformation: {
            sponsors: {
                relation: string;
            employmentStatus: string;
                annualSalary: number;
                annualProfit: number;
            }[];
            sourceOfFund: {
                sourceOfFund: string;
                bankName?: string;
                bankBalance?: number;
                educationLoanAmount?: number;
        };
        };


        relativesLivingAbroad: {
            isRelativesLivingAbroad: boolean;
            relatives: {
                familyRelation: string;
                numberOfRelatives: number;
                relativeStatus: string;
                yearsOfLiving: number;
            }[];
        };

        generalInformation: {
            isFirstTimeInternationalTravaller: boolean;
            isVisaRejectedBefore: boolean;
        };

        travelHistory?: {
            country: string;
            visaTypes: {
                visaType: string;
                totalApplications: number;
                accepted: number;
                rejected: number;
            }[];
        };

        academicBackground: {
            educationLevel: string;
            graduationYear: string;
            gpa: number;
            percentage: number;
            hasStudyGap: boolean;
            studyGapReason: string;
            studyGapActivities: string;
        };
    };
}

