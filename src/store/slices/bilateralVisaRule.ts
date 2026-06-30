import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { CountryStateType } from '../../types/CountryType';
import { BilateralVisaRuleStateType } from '../../types/BilateralVisaRule';


const { getRequest } = apiHandler;
const sliceName = 'bilateralVisaRule';

export const bilateralVisaRuleList = createAsyncThunk(`${sliceName}/bilateralVisaRuleList`, async ({ nationalityId, originId, destinationId, visaType }: { nationalityId: number; originId: number; destinationId: number; visaType: number }) => {
    const response = await getRequest(`${rootConstants.BILATERAL_VISA_RULE}/${nationalityId}/${originId}/${destinationId}/${visaType}`);
    return response;
});




const initialState: BilateralVisaRuleStateType = {
    bilateralVisaRuleDataLoading: false,
    bilateralVisaRuleListData: [],
};

const bilateralVisaRuleSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(bilateralVisaRuleList.pending, (state) => {
            state.bilateralVisaRuleDataLoading = true;
        });
        builder.addCase(bilateralVisaRuleList.fulfilled, (state, action) => {
            state.bilateralVisaRuleListData = action.payload.data;
            state.bilateralVisaRuleDataLoading = false;
        });
        builder.addCase(bilateralVisaRuleList.rejected, (state) => {
            state.bilateralVisaRuleDataLoading = false;
            state.bilateralVisaRuleListData = [];
        });
    },
});

const bilateralVisaRuleReducers = bilateralVisaRuleSlice.reducer;
export default bilateralVisaRuleReducers;