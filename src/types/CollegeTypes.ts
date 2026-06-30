

export interface CollegeStateType {
    collegeModelDataLoading: boolean;
    collegeModelListData: CollegeDataType[];
}

export interface CollegeDataType {
    id: string,
    createdAt: string,
    updatedAt: string,
    createdBy: string,
    updatedBy: string,
    deletedBy: null,
    collegeName: string,
    collegeContact: string,
    collegeEmail: string,
    collegeWebsite: string,
    collegeAddress: string,
    isActive: true
}
