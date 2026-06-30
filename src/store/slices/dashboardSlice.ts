import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiHandler } from '../../services/apiHandler';
import { rootConstants } from '../../globalConstants/rootConstants';
import { DashboardStateType, DashboardOverviewResponse } from '../../types/DashboardType';

const { getRequest } = apiHandler;
const sliceName = 'dashboardOverview';

export const fetchDashboardOverview = createAsyncThunk<
  DashboardOverviewResponse,
  void,
  { rejectValue: string }
>(
  `${sliceName}/fetch`,
  async (_, { rejectWithValue }) => {
    try {
      const response = await getRequest(rootConstants.DASHBOARD_OVERVIEW_URL);
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch dashboard overview');
    }
  }
);

const initialState: DashboardStateType = {
  overviewLoading: false,
  overviewData: null,
  overviewError: null,
};

const dashboardSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    clearDashboardOverview: (state) => {
      state.overviewData = null;
      state.overviewError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardOverview.pending, (state) => {
        state.overviewLoading = true;
        state.overviewError = null;
      })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        state.overviewLoading = false;
        state.overviewData = action.payload;
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.overviewLoading = false;
        state.overviewError = action.payload || 'Failed to fetch dashboard overview';
      });
  },
});

export const { clearDashboardOverview } = dashboardSlice.actions;
export default dashboardSlice.reducer;

