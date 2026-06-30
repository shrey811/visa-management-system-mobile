import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { AppointmentStateType } from '../../types/AppointmentType';

const { getRequest } = apiHandler;
const sliceName = 'appointment';

export const appointmentList = createAsyncThunk(`${sliceName}/appointmentList`, async () => {
    const response = await getRequest(`${rootConstants.APPOINTMENT_URL}/me`);
    return response;
});

export const appointmentOverview = createAsyncThunk(`${sliceName}/appointmentOverview`, async () => {
    const response = await getRequest(rootConstants.APPOINTMENT_INFO_URL);
    return response;
});

export const appointmentDetail = createAsyncThunk(`${sliceName}/appointmentDetail`, async (id: string) => {
    const response = await getRequest(`${rootConstants.APPOINTMENT_URL}/${id}`);
    return response;
});

export const appointmentOffice = createAsyncThunk(`${sliceName}/appointmentOffice`, async (id: string) => {
    const response = await getRequest(`${rootConstants.APPOINTMENT_URL}/${id}/office`);
    return response;
});

const initialState: AppointmentStateType = {
    appointmentListData: null,
    appointmentListLoading: false,
    appointmentOverviewData: null,
    appointmentOverviewLoading: false,
    appointmentDetailData: null,
    appointmentDetailLoading: false,
    appointmentOfficeData: null,
    appointmentOfficeLoading: false,
};

const appointmentSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {
        clearAppointmentData: (state) => {
            state.appointmentListData = null;
        },
        clearAppointmentOverviewData: (state) => {
            state.appointmentOverviewData = null;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(appointmentList.pending, (state) => {
            state.appointmentListLoading = true;
        });
        builder.addCase(appointmentList.fulfilled, (state, action) => {
            state.appointmentListData = action.payload;
            state.appointmentListLoading = false;
        });
        builder.addCase(appointmentList.rejected, (state) => {
            state.appointmentListLoading = false;
            state.appointmentListData = null;
        });
        builder.addCase(appointmentOverview.pending, (state) => {
            state.appointmentOverviewLoading = true;
        });
        builder.addCase(appointmentOverview.fulfilled, (state, action) => {
            state.appointmentOverviewData = action.payload;
            state.appointmentOverviewLoading = false;
        });
        builder.addCase(appointmentOverview.rejected, (state) => {
            state.appointmentOverviewLoading = false;
            state.appointmentOverviewData = null;
        });
        builder.addCase(appointmentDetail.pending, (state) => {
            state.appointmentDetailLoading = true;
        });
        builder.addCase(appointmentDetail.fulfilled, (state, action) => {
            state.appointmentDetailData = action.payload;
            state.appointmentDetailLoading = false;
        });
        builder.addCase(appointmentDetail.rejected, (state) => {
            state.appointmentDetailLoading = false;
            state.appointmentDetailData = null;
        });
        builder.addCase(appointmentOffice.pending, (state) => {
            state.appointmentOfficeLoading = true;
        });
        builder.addCase(appointmentOffice.fulfilled, (state, action) => {
            state.appointmentOfficeData = action.payload;
            state.appointmentOfficeLoading = false;
        });
        builder.addCase(appointmentOffice.rejected, (state) => {
            state.appointmentOfficeLoading = false;
            state.appointmentOfficeData = null;
        });
    },
});

export const { clearAppointmentData, clearAppointmentOverviewData } = appointmentSlice.actions;
export default appointmentSlice.reducer;

