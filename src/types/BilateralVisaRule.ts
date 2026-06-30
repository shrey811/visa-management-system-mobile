export interface BilateralVisaRuleStateType {
    bilateralVisaRuleDataLoading: boolean;
    bilateralVisaRuleListData: BilateralVisaRuleDataType[];
}

export interface BilateralVisaRuleDataType {
    id: string,
    createdAt: string,
    createdBy: string,
    deletedBy: null,
    feeAmount: string,
    feeCurrency: string,
    freeVisa: boolean,

    isActive: boolean,
    isVisaOnArrival: boolean,
    isVisaRequired: boolean,
    notes: string,
    requiredDocuments: [],
    updatedAt: string,
    updatedBy: string,

}