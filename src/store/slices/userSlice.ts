import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { VisaApplicationtStateType } from '../../types/VIsaApplication';
import { userModelStateType } from '../../types/userType';


const { getRequest } = apiHandler;
const sliceName = 'user';

export const userList = createAsyncThunk(`${sliceName}/userList`, async () => {
    const response = await getRequest(`${rootConstants.USER_URL}`);
    return response;
});

const initialState: userModelStateType = {
    userModelDataLoading: false,
    userModelListData: [],
};

const userSlice = createSlice({
    name: sliceName,
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(userList.pending, (state) => {
            state.userModelDataLoading = true;
        });
        builder.addCase(userList.fulfilled, (state, action) => {
            state.userModelListData = action.payload;
            state.userModelDataLoading = false;
        });
        builder.addCase(userList.rejected, (state) => {
            state.userModelDataLoading = false;
            state.userModelListData = [];
        });
    },
});

const userReducers = userSlice.reducer;
export default userReducers;