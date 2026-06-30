import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { CountryStateType } from '../../types/CountryType';
import { StateType } from '../../types/StateType';


const { getRequest } = apiHandler;
const sliceName = 'state';

export const stateList = createAsyncThunk(`${sliceName}/stateList`, async () => {
    const response = await getRequest(`${rootConstants.STATE_URL}`);
    return response;
});

export const stateCountryList = createAsyncThunk(`${sliceName}/stateList`, async (countryId: any) => {
    const response = await getRequest(`${rootConstants.STATE_URL}/country/${countryId}?page=1&limit=500`);
    return response;
});
const initialState: StateType = {
    stateModelDataLoading: false,
    stateModelListData: [],
};

const stateSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(stateList.pending, (state) => {
            state.stateModelDataLoading = true;
        });
        builder.addCase(stateList.fulfilled, (state, action) => {
            state.stateModelListData = action.payload?.data;
            state.stateModelDataLoading = false;
        });
        builder.addCase(stateList.rejected, (state) => {
            state.stateModelDataLoading = false;
            state.stateModelListData = [];
        });

    },
});

const stateReducers = stateSlice.reducer;
export default stateReducers;