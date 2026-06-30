import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { StudentVisaFormState, TravelerVisaFormState, VisaApplicationLatestProgressResponse, VisaApplicationtStateType } from '../../types/VIsaApplication';
import { deepMerge } from '../../utils/merge';

const { getRequest } = apiHandler;
const { postRequest } = apiHandler;
const sliceName = 'visaApplication';

export const visaApplicationList = createAsyncThunk(`${sliceName}/visaApplicationList`, async () => {
    const response = await getRequest(`${rootConstants.VISA_APPLICATION_URL}/me`);
    return response;
});

export const visaApplicationDetails = createAsyncThunk(`${sliceName}/visaApplicationDetails`, async (id: string) => {
    const response = await getRequest(`${rootConstants.VISA_APPLICATION_URL}/${id}/applicant`);
    return response;
});

export const visaApplicationTravelAdd = createAsyncThunk(
    `${sliceName}/visaApplicationList`, 
    async (initaldata: any, { rejectWithValue }) => {
        try {
            const response = await postRequest(`${rootConstants.VISA_APPLICATION_URL}/traveller`, initaldata);
            return response;
        } catch (error: any) {
            // Log error in Redux thunk
            console.error('=== visaApplicationTravelAdd Thunk Error ===');
            console.error('Error object:', error);
            console.error('Error message:', error?.message);
            console.error('Error data:', error?.data);
            console.error('Error code:', error?.code);
            console.error('Payload sent:', initaldata);
            console.error('===========================================');
            return rejectWithValue(error?.data || error?.message || 'Failed to submit travel visa application');
        }
    }
);

export const visaApplicationStudentAdd = createAsyncThunk(
    `${sliceName}/visaApplicationList`, 
    async (initaldata: any, { rejectWithValue }) => {
        try {
            const response = await postRequest(`${rootConstants.VISA_APPLICATION_URL}/student`, initaldata);
            return response;
        } catch (error: any) {
            // Log error in Redux thunk
            console.error('=== visaApplicationStudentAdd Thunk Error ===');
            console.error('Error object:', error);
            console.error('Error message:', error?.message);
            console.error('Error data:', error?.data);
            console.error('Error code:', error?.code);
            console.error('Payload sent:', initaldata);
            console.error('============================================');
            return rejectWithValue(error?.data || error?.message || 'Failed to submit student visa application');
        }
    }
);

export const fetchLatestVisaProgress = createAsyncThunk<
    VisaApplicationLatestProgressResponse,
    void,
    { rejectValue: string }
>(
    `${sliceName}/latestProgress`,
    async (_, { rejectWithValue }) => {
        try {
            const response = await getRequest(rootConstants.VISA_APPLICATION_LATEST_PROGRESS_URL);
            return response;
        } catch (error: any) {
            return rejectWithValue(error?.message || 'Failed to fetch latest visa progress');
        }
    }
);
const initialState: VisaApplicationtStateType = {
    visaApplicationtDataLoading: false,
    visaApplicationListData: [],
    latestProgressLoading: false,
    latestProgressData: null,
    latestProgressError: null,
    formData: {
        origin: null,
        destination: null,
        visaType: null,
        bilateralVisaRuleId: null,
        travelerForm: undefined,
        studentForm: undefined,
    },
};
const visaApplicationSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {
        updateFormData: (state, action) => {
            const { travelerForm, studentForm, ...rest } = action.payload;

            state.formData = {
                ...state.formData,
                ...rest,
            };
        },
        updateTravelerForm(state, { payload }) {
            state.formData.travelerForm ??= {} as any;

            if (payload?.additionalInformation) {
                const curr = state.formData.travelerForm.additionalInformation
                    ?? ({} as TravelerVisaFormState["additionalInformation"]);
                state.formData.travelerForm.additionalInformation =
                    deepMerge(curr, payload.additionalInformation as Partial<typeof curr>);
            }

            const { additionalInformation, ...rest } = payload || {};
            Object.assign(state.formData.travelerForm, rest);
            console.log("[updatetravelerForm] Updated travelerForm:", state.formData.travelerForm);
        },

        updateStudentForm(state, { payload }) {
            state.formData.studentForm ??= {} as any;

            if (payload?.additionalInformation) {
                const curr = state.formData.studentForm.additionalInformation
                    ?? ({} as StudentVisaFormState["additionalInformation"]);
                state.formData.studentForm.additionalInformation =
                    deepMerge(curr, payload.additionalInformation as Partial<typeof curr>);
            }

            const { additionalInformation, ...rest } = payload || {};
            Object.assign(state.formData.studentForm, rest);

            console.log("[updateStudentForm] Updated studentForm:", state.formData.studentForm);
        },


        resetFormData: (state) => {
            state.formData = initialState.formData;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(visaApplicationList.pending, (state) => {
            state.visaApplicationtDataLoading = true;
        });
        builder.addCase(visaApplicationList.fulfilled, (state, action) => {
            state.visaApplicationListData = action.payload;
            state.visaApplicationtDataLoading = false;
        });
        builder.addCase(visaApplicationList.rejected, (state) => {
            state.visaApplicationtDataLoading = false;
            state.visaApplicationListData = [];
        });
        builder
            .addCase(fetchLatestVisaProgress.pending, (state) => {
                state.latestProgressLoading = true;
                state.latestProgressError = null;
            })
            .addCase(fetchLatestVisaProgress.fulfilled, (state, action) => {
                state.latestProgressLoading = false;
                state.latestProgressData = action.payload;
            })
            .addCase(fetchLatestVisaProgress.rejected, (state, action) => {
                state.latestProgressLoading = false;
                state.latestProgressError = action.payload || 'Failed to fetch latest visa progress';
            });
    },
});


const visaApplicationReducers = visaApplicationSlice.reducer;
export const {
    updateFormData,
    updateTravelerForm,
    updateStudentForm,
    resetFormData,
} = visaApplicationSlice.actions;



export default visaApplicationReducers;