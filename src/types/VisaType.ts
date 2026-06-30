export interface VisaTypeStateType {
    visaTypeDataLoading: boolean;
    visaTypeListData: VisaTypeDataType[];
}

export interface VisaTypeDataType {
    id: string;
    name: string;
    code: string;
    description: string;
    country: string; // UUID of the associated country
    category: string; // e.g., "TOURIST"
    baseFee: number;
    processingOfficeType: string; // e.g., "Airport / Online"
    processingTimeMin: number;
    processingTimeMax: number;
    validityPeriod: number; // in months/days depending on app logic
    maxStayPeriod: number; // in days
    isVisaRequired: boolean;
    isVisaOnArrival: boolean;
    isExtendable: boolean;
    needsBiometrics: boolean;
    needsInterview: boolean;
    requiredDocuments: string[];
    eligibilityCriteria: string
}
