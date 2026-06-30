import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { CountryStateType } from '../../types/CountryType';
import { StateType } from '../../types/StateType';
import { UniversitiesStateType } from '../../types/UniversitiesTypes';


const { getRequest } = apiHandler;
const sliceName = 'universities';

export const universitiesList = createAsyncThunk(`${sliceName}/universitiesList`, async () => {
    const response = await getRequest(`${rootConstants.UNIVERSITIES_URL}`);
    return response;
});

export const universitiesIDList = createAsyncThunk(`${sliceName}/universitiesidList`, async (id: any) => {
    const response = await getRequest(`${rootConstants.UNIVERSITIES_URL}/state/${id}?page=1&limit=500`);
    return response;
});
const initialState: UniversitiesStateType = {
    universitiesModelDataLoading: false,
    universitiesModelListData: [],
};

const universitiesSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(universitiesList.pending, (state) => {
            state.universitiesModelDataLoading = true;
        });
        builder.addCase(universitiesList.fulfilled, (state, action) => {
            state.universitiesModelListData = action.payload?.data;
            state.universitiesModelDataLoading = false;
        });
        builder.addCase(universitiesList.rejected, (state) => {
            state.universitiesModelDataLoading = false;
            state.universitiesModelListData = [];
        });
    },
});

const universitiesReducers = universitiesSlice.reducer;
export default universitiesReducers;