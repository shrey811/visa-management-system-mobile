import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { CountryStateType } from '../../types/CountryType';


const { getRequest } = apiHandler;
const sliceName = 'country';

export const countryList = createAsyncThunk(`${sliceName}/countryList`, async () => {
    const response = await getRequest(`${rootConstants.COUNTRY_URL}?page=1&limit=300`);
    return response;
});




const initialState: CountryStateType = {
    countryModelDataLoading: false,
    countryModelListData: [],
};

const countrySlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(countryList.pending, (state) => {
            state.countryModelDataLoading = true;
        });
        builder.addCase(countryList.fulfilled, (state, action) => {
            state.countryModelListData = action.payload.data;
            state.countryModelDataLoading = false;
        });
        builder.addCase(countryList.rejected, (state) => {
            state.countryModelDataLoading = false;
            state.countryModelListData = [];
        });
    },
});

const countryReducers = countrySlice.reducer;
export default countryReducers;