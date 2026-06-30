export interface CourseStateType {
    courseModelDataLoading: boolean;
    courseModelListData: CourseDataType[];
}

export interface CourseDataType {

    id: string,
    createdAt: string,
    updatedAt: string,
    createdBy: string,
    updatedBy: string,
    deletedBy: null,
    courseName: string,
    description: string,
    durationMonths: number,
    courseLevel: string,
    credits: number,
    fee: 100.00,
    courseMode: string,
    prerequisites: [
        string
    ],
    startDate: string,
    endDate: string
    seatsAvailable: number,
    languageOfInstruction: string
    isActive: true


}
