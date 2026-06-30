export interface CountryStateType {
    countryModelDataLoading: boolean;
    countryModelListData: CountryDataType[];
}

export interface CountryDataType {
    id: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    updatedBy: string;
    deletedBy: string | null;
    countryCode: string;
    name: string;
    region: string;
    subregion: string;
    currency: string;
    phoneCode: string;
    flagUrl: string;
    isActive: boolean;
    countryFlag: string | null;
}