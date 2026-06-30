import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiHandler } from '../../services/apiHandler';
import { handleResponse } from '../../services/handleResponse';
import { rootConstants, STORAGE_KEY } from '../../globalConstants/rootConstants';
import { LoginStateType } from '../../types/LoginType';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { postRequest, getRequest } = apiHandler;
const sliceName = 'LOGIN';

// Async thunk
export const login = createAsyncThunk<
  any,
  any,
  { rejectValue: string }
>(
  `${sliceName}/login`,
  async (initialData, { rejectWithValue }) => {
    try {
      const response = await postRequest(`${rootConstants.LOGIN_URL}`, initialData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Login failed');
    }
  }
);

// Google login async thunk
export const googleLogin = createAsyncThunk<
  any,
  { idToken: string },
  { rejectValue: string }
>(
  `${sliceName}/googleLogin`,
  async ({ idToken }, { rejectWithValue }) => {
    try {
      const response = await postRequest(`${rootConstants.GOOGLE_LOGIN_URL}`, { idToken });
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Google login failed');
    }
  }
);

// Async thunk to fetch current user data
export const fetchCurrentUser = createAsyncThunk(
  `${sliceName}/fetchCurrentUser`,
  async () => {
    const response = await getRequest(`${rootConstants.USER_URL}`);
    return response;
  }
);

// Async thunk to send email OTP for forgot password
export const sendEmailOtp = createAsyncThunk<
  any,
  { email: string },
  { rejectValue: string }
>(
  `${sliceName}/sendEmailOtp`,
  async ({ email }, { rejectWithValue }) => {
    try {
      // Send email as query parameter in URL
      const url = `${rootConstants.SEND_EMAIL_OTP_URL}?email=${encodeURIComponent(email)}`;
      // POST request with empty body (email is in query params)
      const response = await postRequest(url, '', false, false);
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to send OTP');
    }
  }
);

// Async thunk to verify email OTP
export const verifyEmailOtp = createAsyncThunk<
  any,
  { email: string; otp: string },
  { rejectValue: string }
>(
  `${sliceName}/verifyEmailOtp`,
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      // POST request with email and otp in body, Content-Type header needed
      const url = `${rootConstants.VERIFY_EMAIL_OTP_URL}`;
      const requestFn = async () => {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'accept': '*/*',
          },
          body: JSON.stringify({ email, otp }),
        });
        return handleResponse(response, requestFn);
      };
      const response = await requestFn();
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to verify OTP');
    }
  }
);

// Async thunk to change password
export const changePassword = createAsyncThunk<
  any,
  { currentPassword: string; newPassword: string; confirmPassword: string },
  { rejectValue: string }
>(
  `${sliceName}/changePassword`,
  async ({ currentPassword, newPassword, confirmPassword }, { rejectWithValue }) => {
    try {
      const response = await postRequest(`${rootConstants.CHANGE_PASSWORD_URL}`, { 
        currentPassword, 
        newPassword, 
        confirmPassword 
      });
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to change password');
    }
  }
);

// Async thunk to reset password (for forgot password flow)
export const resetPassword = createAsyncThunk<
  any,
  { token: string; password: string; confirmPassword: string },
  { rejectValue: string }
>(
  `${sliceName}/resetPassword`,
  async ({ token, password, confirmPassword }, { rejectWithValue }) => {
    try {
      // POST request with token, password, and confirmPassword in body
      const url = `${rootConstants.RESET_PASSWORD_URL}`;
      const requestFn = async () => {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'accept': '*/*',
          },
          body: JSON.stringify({ token, password, confirmPassword }),
        });
        return handleResponse(response, requestFn);
      };
      const response = await requestFn();
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to reset password');
    }
  }
);
// 

const initialState: LoginStateType = {
  loginDataLoading: false,
  loginListData: [],
  loginError: null,
  isLoggedIn: false,
  user: null,
};


const loginSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    resetLoginState: (state) => {
      state.loginDataLoading = false;
      state.loginListData = [];
      state.loginError = null;
      state.user = null;
      state.isLoggedIn = false;
    },
    logout: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.loginListData = [];
      AsyncStorage.multiRemove([
        `${STORAGE_KEY}_ACCESS`,
        `${STORAGE_KEY}_REFRESH`,
        `${STORAGE_KEY}_REMEMBER_EMAIL`,
        `${STORAGE_KEY}_REMEMBER_PASSWORD`
      ]);
    },
    sessionExpired: (state) => {
      state.isLoggedIn = false;
      state.user = null;
      state.loginListData = [];
      AsyncStorage.multiRemove([
        `${STORAGE_KEY}_ACCESS`,
        `${STORAGE_KEY}_REFRESH`,
      ]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loginDataLoading = true;
        state.loginError = null;
      })

      .addCase(login.fulfilled, (state, action) => {
        const { accessToken, refreshToken, assignedRoles, ...rest } = action.payload.data;
        console.log('=== LOGIN RESPONSE DEBUG ===');
        console.log('Full login response:', action.payload);
        console.log('Login data:', action.payload.data);
        console.log('Rest data (user info):', rest);
        console.log('User ID from rest:', rest.id);
        console.log('============================');

        state.loginDataLoading = false;
        state.loginError = null;
        state.loginListData = action.payload;
        state.user = { ...rest, roles: assignedRoles };
        state.isLoggedIn = true;

        // Save tokens to storage
        AsyncStorage.setItem(`${STORAGE_KEY}_ACCESS`, accessToken);
        AsyncStorage.setItem(`${STORAGE_KEY}_REFRESH`, refreshToken);
      })
      .addCase(login.rejected, (state, action) => {
        state.loginDataLoading = false;
        state.loginListData = [];
        state.loginError = action.payload || 'Login failed';
      });

    // Google Login
    builder
      .addCase(googleLogin.pending, (state) => {
        state.loginDataLoading = true;
        state.loginError = null;
      })
      .addCase(googleLogin.fulfilled, (state, action) => {
        // Google login API returns data directly (not wrapped in 'data' property)
        // Handle both cases: action.payload.data (if wrapped) or action.payload directly
        const responseData = action.payload.data || action.payload;
        const { accessToken, refreshToken, assignedRoles, ...rest } = responseData;
        
        console.log('=== GOOGLE LOGIN RESPONSE DEBUG ===');
        console.log('Full google login response:', action.payload);
        console.log('Response data:', responseData);
        console.log('Access Token:', accessToken ? 'Present' : 'Missing');
        console.log('Refresh Token:', refreshToken ? 'Present' : 'Missing');
        console.log('Assigned Roles:', assignedRoles);
        console.log('Rest data (user info):', rest);
        console.log('============================');

        if (!accessToken || !refreshToken) {
          console.error('Google login response missing tokens!');
          state.loginDataLoading = false;
          state.loginError = 'Invalid response from server';
          return;
        }

        state.loginDataLoading = false;
        state.loginError = null;
        state.loginListData = action.payload;
        state.user = { ...rest, roles: assignedRoles };
        state.isLoggedIn = true;

        // Save tokens to storage
        AsyncStorage.setItem(`${STORAGE_KEY}_ACCESS`, accessToken);
        AsyncStorage.setItem(`${STORAGE_KEY}_REFRESH`, refreshToken);
      })
      .addCase(googleLogin.rejected, (state, action) => {
        state.loginDataLoading = false;
        state.loginListData = [];
        state.loginError = action.payload || 'Google login failed';
      });

    // Fetch Current User
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loginDataLoading = true;
        state.loginError = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        console.log('=== FETCH CURRENT USER DEBUG ===');
        console.log('Current user response:', action.payload);
        console.log('User ID from response:', action.payload.data?.id);
        console.log('================================');

        state.loginDataLoading = false;
        state.loginError = null;
        // Update user data with the fetched data
        state.user = action.payload.data;
        state.isLoggedIn = true;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loginDataLoading = false;
        state.loginError = action.error.message || 'Failed to fetch user data';
      });
  },
});

export const { resetLoginState, logout, sessionExpired } = loginSlice.actions;

export default loginSlice.reducer;
