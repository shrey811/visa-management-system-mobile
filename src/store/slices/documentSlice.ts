import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { DocumentStateType } from '../../types/DocumentType';

const { getRequest, postRequest } = apiHandler;
const sliceName = 'document';

export const documentList = createAsyncThunk(`${sliceName}/documentList`, async (filters?: string) => {
    const url = filters ? `${rootConstants.DOCUMENT_URL}/me?filters=${filters}` : `${rootConstants.DOCUMENT_URL}/me`;
    const response = await getRequest(url);
    return response;
});

export const documentOverview = createAsyncThunk(`${sliceName}/documentOverview`, async () => {
    const response = await getRequest(`${rootConstants.DOCUMENT_URL}/office/overview`);
    return response;
});

export const documentInfo = createAsyncThunk(`${sliceName}/documentInfo`, async (id: string) => {
    const response = await getRequest(`${rootConstants.DOCUMENT_URL}/${id}/info/me`);
    return response;
});

export const remainingDocuments = createAsyncThunk(`${sliceName}/remainingDocuments`, async () => {
    const response = await getRequest(`${rootConstants.DOCUMENT_URL}/me/remaining-documents`);
    return response;
});

// Upload document for a visa application
export const uploadVisaApplicationDocument = createAsyncThunk(
    `${sliceName}/uploadVisaApplicationDocument`,
    async (
        payload: { visaApplicationId: string; documentTypeId: string; documentId: string },
        { rejectWithValue }
    ) => {
        try {
            const response = await postRequest(
                `${rootConstants.VISA_APPLICATION_DOCUMENT_UPLOAD_URL}/${payload.visaApplicationId}`,
                {
                    documentTypeId: payload.documentTypeId,
                    documentId: payload.documentId,
                }
            );
            return response;
        } catch (error: any) {
            // Detailed error logging
            console.error('=== uploadVisaApplicationDocument Error ===');
            console.error('Error object:', error);
            console.error('Error message:', error?.message);
            console.error('Error response:', error?.response);
            console.error('Error response data:', error?.response?.data);
            console.error('Error response status:', error?.response?.status);
            console.error('Error payload:', error?.payload);
            console.error('Upload payload sent:', payload);
            console.error('Full error stack:', error?.stack);
            console.error('==========================================');
            
            const errorMessage = error?.response?.data?.message || error?.message || error?.payload || 'Failed to upload document';
            return rejectWithValue(errorMessage);
        }
    }
);

const initialState: DocumentStateType = {
    documentListData: null,
    documentListLoading: false,
    documentOverviewData: null,
    documentOverviewLoading: false,
    documentInfoData: null,
    documentInfoLoading: false,
    remainingDocumentsData: null,
    remainingDocumentsLoading: false,
    uploadDocumentLoading: false,
    uploadDocumentError: null,
    uploadDocumentData: null,
};

const documentSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {
        clearDocumentData: (state) => {
            state.documentListData = null;
        },
        clearDocumentOverviewData: (state) => {
            state.documentOverviewData = null;
        },
        clearDocumentInfoData: (state) => {
            state.documentInfoData = null;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(documentList.pending, (state) => {
            state.documentListLoading = true;
        });
        builder.addCase(documentList.fulfilled, (state, action) => {
            state.documentListData = action.payload;
            state.documentListLoading = false;
        });
        builder.addCase(documentList.rejected, (state) => {
            state.documentListLoading = false;
            state.documentListData = null;
        });
        builder.addCase(documentOverview.pending, (state) => {
            state.documentOverviewLoading = true;
        });
        builder.addCase(documentOverview.fulfilled, (state, action) => {
            state.documentOverviewData = action.payload;
            state.documentOverviewLoading = false;
        });
        builder.addCase(documentOverview.rejected, (state) => {
            state.documentOverviewLoading = false;
            state.documentOverviewData = null;
        });
        builder.addCase(documentInfo.pending, (state) => {
            state.documentInfoLoading = true;
        });
        builder.addCase(documentInfo.fulfilled, (state, action) => {
            state.documentInfoData = action.payload;
            state.documentInfoLoading = false;
        });
        builder.addCase(documentInfo.rejected, (state) => {
            state.documentInfoLoading = false;
            state.documentInfoData = null;
        });
        builder.addCase(remainingDocuments.pending, (state) => {
            state.remainingDocumentsLoading = true;
        });
        builder.addCase(remainingDocuments.fulfilled, (state, action) => {
            state.remainingDocumentsLoading = false;
            state.remainingDocumentsData = action.payload;
        });
        builder.addCase(remainingDocuments.rejected, (state) => {
            state.remainingDocumentsLoading = false;
            state.remainingDocumentsData = null;
        });
        builder.addCase(uploadVisaApplicationDocument.pending, (state) => {
            state.uploadDocumentLoading = true;
            state.uploadDocumentError = null;
        });
        builder.addCase(uploadVisaApplicationDocument.fulfilled, (state, action) => {
            state.uploadDocumentLoading = false;
            state.uploadDocumentData = action.payload;
        });
        builder.addCase(uploadVisaApplicationDocument.rejected, (state, action) => {
            state.uploadDocumentLoading = false;
            state.uploadDocumentError = action.payload as string;
        });
    },
});

export const { clearDocumentData, clearDocumentOverviewData, clearDocumentInfoData } = documentSlice.actions;
export default documentSlice.reducer;
