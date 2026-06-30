import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { CountryStateType } from '../../types/CountryType';
import { CollegeStateType } from '../../types/CollegeTypes';


const { getRequest } = apiHandler;
const sliceName = 'collage';

export const collegeList = createAsyncThunk(`${sliceName}/collageList`, async () => {
    const response = await getRequest(`${rootConstants.COLLEGE_URL}`);
    return response;
});

export const collegeNonAffiliatedList = createAsyncThunk(`${sliceName}/collagenonaffiliatedList`, async () => {
    const response = await getRequest(`${rootConstants.COLLEGE_URL}/non-affiliated?page=1&limit=500`);
    return response;
});

export const collegeUniversitiesList = createAsyncThunk(`${sliceName}/collageList`, async (id: any) => {
    const response = await getRequest(`${rootConstants.COLLEGE_URL}/university/${id}?page=1&limit=500`);
    return response;
});


const initialState: CollegeStateType = {
    collegeModelDataLoading: false,
    collegeModelListData: [],
};

const collegeSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(collegeList.pending, (state) => {
            state.collegeModelDataLoading = true;
        });
        builder.addCase(collegeList.fulfilled, (state, action) => {
            state.collegeModelListData = action.payload?.data;
            state.collegeModelDataLoading = false;
        });
        builder.addCase(collegeList.rejected, (state) => {
            state.collegeModelDataLoading = false;
            state.collegeModelListData = [];
        });
    },
});

const collegeReducers = collegeSlice.reducer;
export default collegeReducers;