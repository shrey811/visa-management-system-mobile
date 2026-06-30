

export interface StateType {
    stateModelDataLoading: boolean;
    stateModelListData: StateDataType[];
}

export interface StateDataType {
    id: string,
    createdAt: string,
    updatedAt: string,
    createdBy: string,
    updatedBy: string,
    deletedBy: null,
    stateCode: string,
    stateName: string,
}