import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { VisaApplicationtStateType } from '../../types/VIsaApplication';
import { VisaTypeStateType } from '../../types/VisaType';

const { getRequest } = apiHandler;
const sliceName = 'visaType';


export const visaTypeList = createAsyncThunk(
    `${sliceName}/visaTypeList`,
    async ({ nationalityId, originId, destinationId }: { nationalityId: number; originId: number; destinationId: number }) => {
        const response = await getRequest(
            `${rootConstants.VISA_TYPE_URL}/${nationalityId}/${originId}/${destinationId}`
        );
        return response;
    }
);

export const visaTypeListInfo = createAsyncThunk(
    `${sliceName}/visaTypeListInfo`,
    async ({ id, }: { id: number; }) => {
        const response = await getRequest(
            `${rootConstants.VISA_TYPE_URL}/${id}/info`
        );
        return response;
    }
);
export const visaTypeCountryListInfo = createAsyncThunk(
    `${sliceName}/visaTypeListInfo`,
    async ({ id, }: { id: any; }) => {
        const response = await getRequest(
            `${rootConstants.VISA_TYPE_URL}/country/${id}`
        );
        return response;
    }
);
const initialState: VisaTypeStateType = {
    visaTypeDataLoading: false,
    visaTypeListData: [],
};

const visaTypeSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(visaTypeList.pending, (state) => {
            state.visaTypeDataLoading = true;
        });
        builder.addCase(visaTypeList.fulfilled, (state, action) => {
            state.visaTypeListData = action.payload?.data.visaTypes;
            state.visaTypeDataLoading = false;
        });
        builder.addCase(visaTypeList.rejected, (state) => {
            state.visaTypeDataLoading = false;
            state.visaTypeListData = [];
        });
    },
});

const visaTypeReducers = visaTypeSlice.reducer;
export default visaTypeReducers;