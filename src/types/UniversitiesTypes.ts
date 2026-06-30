
export interface UniversitiesStateType {
    universitiesModelDataLoading: boolean;
    universitiesModelListData: UniversitiesDataType[];
}

export interface UniversitiesDataType {
    id: string,
    createdAt: string,
    updatedAt: string,
    createdBy: string,
    updatedBy: string,
    deletedBy: null,
    universityName: string,
    address: string,
    website: string,
    establishedYear: number,
    universityType: string,
    description: string,
    accreditationBodies: null,
    ranking: number,
    contactEmail: string,
    contactPhone: string,
    logoUrl: null,
    isActive: true
}