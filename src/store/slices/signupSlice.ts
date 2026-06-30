import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { SignupStateType } from '../../types/SignupType';

const { postRequest } = apiHandler;

const sliceName = 'SIGNUP';

// export const signup = createAsyncThunk(`${sliceName}/signup`, async (initialData) => {
//     const response = await postRequest(`${rootConstants.SIGNUP_URL}`, initialData);
//     return response
// });

// Async thunk
export const signup = createAsyncThunk<
  any,
  any,
  { rejectValue: string }
>(
  `${sliceName}/signup`,
  async (initialData, { rejectWithValue }) => {
    try {
      const response = await postRequest(`${rootConstants.SIGNUP_URL}`, initialData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Login failed');
    }
  }
);

const initialState: SignupStateType = {
  signupDataLoading: false,
  signupListData: [],
};

const signupSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(signup.pending, (state) => {
      state.signupDataLoading = true;
    });
    builder.addCase(signup.fulfilled, (state, action) => {
      state.signupListData = action.payload;
      state.signupDataLoading = false;
    });
    builder.addCase(signup.rejected, (state) => {
      state.signupDataLoading = false;
      state.signupListData = [];
    });
  },
});

const signupReducers = signupSlice.reducer;
export default signupReducers;