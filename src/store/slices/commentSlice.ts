import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
const { getRequest, postRequest } = apiHandler;
const sliceName = 'comment';

// Async thunk for posting a comment
export const postComment = createAsyncThunk<
    any,
    { applicantAuthor: string; content: string },
    { rejectValue: string }
>(
    `${sliceName}/postComment`,
    async (commentData: { applicantAuthor: string; content: string }, { rejectWithValue }) => {
        try {
        console.log('Comment slice - posting comment with data:', commentData);
        console.log('Comment slice - posting to URL:', rootConstants.COMMENT_URL);
        const response = await postRequest(rootConstants.COMMENT_URL, commentData);
        console.log('Comment slice - post comment response:', response);
        return response;
        } catch (error: any) {
            return rejectWithValue(error?.message || 'Failed to post comment');
        }
    }
);

// Async thunk for linking comment to visa application
export const linkCommentToVisaApplication = createAsyncThunk(
    `${sliceName}/linkCommentToVisaApplication`,
    async (linkData: { comment: string; visaApplication: string }) => {
        console.log('Comment slice - linking comment with data:', linkData);
        console.log('Comment slice - linking to URL:', rootConstants.VISA_APPLICATION_COMMENT_URL);
        const response = await postRequest(rootConstants.VISA_APPLICATION_COMMENT_URL, linkData);
        console.log('Comment slice - link comment response:', response);
        return response;
    }
);

// Async thunk for fetching comments for a visa application
export const getVisaApplicationComments = createAsyncThunk(
    `${sliceName}/getVisaApplicationComments`,
    async (visaApplicationId: string) => {
        // Use the correct endpoint: /api/visa/application/comment/{visaApplicationId}
        const response = await getRequest(`${rootConstants.VISA_APPLICATION_COMMENT_URL}/${visaApplicationId}`);
        console.log('Fetched comments response:', response);
        return response;
    }
);

interface CommentState {
    postCommentLoading: boolean;
    postCommentError: string | null;
    postCommentData: any | null;

    linkCommentLoading: boolean;
    linkCommentError: string | null;
    linkCommentData: any | null;

    commentsLoading: boolean;
    commentsError: string | null;
    commentsData: any[] | null;
}

const initialState: CommentState = {
    postCommentLoading: false,
    postCommentError: null,
    postCommentData: null,

    linkCommentLoading: false,
    linkCommentError: null,
    linkCommentData: null,

    commentsLoading: false,
    commentsError: null,
    commentsData: null,
};

const commentSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {
        clearCommentData: (state) => {
            state.postCommentData = null;
            state.postCommentError = null;
        },
        clearLinkData: (state) => {
            state.linkCommentData = null;
            state.linkCommentError = null;
        },
        clearCommentsData: (state) => {
            state.commentsData = null;
            state.commentsError = null;
        },
    },
    extraReducers: (builder) => {
        // Post Comment
        builder
            .addCase(postComment.pending, (state) => {
                state.postCommentLoading = true;
                state.postCommentError = null;
            })
            .addCase(postComment.fulfilled, (state, action) => {
                state.postCommentLoading = false;
                state.postCommentData = action.payload;
            })
            .addCase(postComment.rejected, (state, action) => {
                state.postCommentLoading = false;
                state.postCommentError = action.error.message || 'Failed to post comment';
            });

        // Link Comment to Visa Application
        builder
            .addCase(linkCommentToVisaApplication.pending, (state) => {
                state.linkCommentLoading = true;
                state.linkCommentError = null;
            })
            .addCase(linkCommentToVisaApplication.fulfilled, (state, action) => {
                state.linkCommentLoading = false;
                state.linkCommentData = action.payload;
            })
            .addCase(linkCommentToVisaApplication.rejected, (state, action) => {
                state.linkCommentLoading = false;
                state.linkCommentError = action.error.message || 'Failed to link comment';
            });

        // Get Visa Application Comments
        builder
            .addCase(getVisaApplicationComments.pending, (state) => {
                state.commentsLoading = true;
                state.commentsError = null;
            })
            .addCase(getVisaApplicationComments.fulfilled, (state, action) => {
                state.commentsLoading = false;
                state.commentsData = action.payload.data || [];
            })
            .addCase(getVisaApplicationComments.rejected, (state, action) => {
                state.commentsLoading = false;
                state.commentsError = action.error.message || 'Failed to fetch comments';
            });
    },
});

export const { clearCommentData, clearLinkData, clearCommentsData } = commentSlice.actions;
export default commentSlice.reducer;
