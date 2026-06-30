export interface userModelStateType {
    userModelDataLoading: boolean;
    userModelListData: UserModelDataType[];
}

export interface UserModelDataType {
    id: string;
    firstName: string;
    middlename: string | null;
    lastName: string;
    email: string;
    contact: string;
    dateOfBirth: string | null;
    gender: string | null;
    passport: string | null;
    profilePicture: string | null;
    office: string;
    roles: string[]; // e.g., ["SuperAdmin"]
    tenant: string;
}