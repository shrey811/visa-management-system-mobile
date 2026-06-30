import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiHandler } from '../../services/apiHandler';
import { rootConstants } from '../../globalConstants/rootConstants';
import { NotificationStateType, NotificationApiResponse, UpdateNotificationStatusResponse, UpdateNotificationStatusBulkResponse, SaveDeviceTokenPayload } from '../../types/NotificationType';

const { getRequest, postRequest, patchRequest } = apiHandler;
const sliceName = 'NOTIFICATION';

// Fetch notifications with pagination
export const fetchNotifications = createAsyncThunk<
  NotificationApiResponse,
  { page: number; limit: number },
  { rejectValue: string }
>(
  `${sliceName}/fetchNotifications`,
  async ({ page, limit }, { rejectWithValue }) => {
    try {
      const response = await getRequest(
        `${rootConstants.NOTIFICATION_URL}?page=${page}&limit=${limit}`
      );
      return response as NotificationApiResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch notifications');
    }
  }
);

// Update single notification status
export const updateNotificationStatus = createAsyncThunk<
  UpdateNotificationStatusResponse,
  { id: string; status: 'READ' },
  { rejectValue: string }
>(
  `${sliceName}/updateNotificationStatus`,
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await patchRequest(
        `${rootConstants.NOTIFICATION_UPDATE_STATUS_URL.replace('{id}', id)}?status=${status}`,
        null
      );
      return response as UpdateNotificationStatusResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to update notification status');
    }
  }
);

// Update multiple notifications status (bulk)
export const updateNotificationStatusBulk = createAsyncThunk<
  UpdateNotificationStatusBulkResponse,
  { notificationIds: string[]; status: 'READ' },
  { rejectValue: string }
>(
  `${sliceName}/updateNotificationStatusBulk`,
  async ({ notificationIds, status }, { rejectWithValue }) => {
    try {
      const response = await patchRequest(
        `${rootConstants.NOTIFICATION_UPDATE_STATUS_BULK_URL}?status=${status}`,
        { notificationIds } as any
      );
      return response as UpdateNotificationStatusBulkResponse;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to update notifications status');
    }
  }
);

// Save device token to backend
export const saveDeviceToken = createAsyncThunk<
  any,
  SaveDeviceTokenPayload,
  { rejectValue: string }
>(
  `${sliceName}/saveDeviceToken`,
  async (payload, { rejectWithValue }) => {
    try {
      const response = await postRequest(
        `${rootConstants.SAVE_DEVICE_TOKEN_URL}`,
        payload
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to save device token');
    }
  }
);

const initialState: NotificationStateType = {
  notificationDataLoading: false,
  notificationListData: [],
  notificationError: null,
  unreadCount: 0,
  fcmToken: null,
  notificationPermissionStatus: null,
};

const notificationSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    setFcmToken: (state, action) => {
      state.fcmToken = action.payload;
    },
    setNotificationPermissionStatus: (state, action) => {
      state.notificationPermissionStatus = action.payload;
    },
    addNotification: (state, action) => {
      // Check if notification with same ID already exists
      const existingIndex = state.notificationListData.findIndex(
        (n) => n.id === action.payload.id
      );
      
      if (existingIndex === -1) {
        // Add new notification to the beginning of the list
        state.notificationListData = [action.payload, ...state.notificationListData];
        // Update unread count if notification is not read
        if (action.payload.status !== 'READ' && !action.payload.readAt) {
          state.unreadCount += 1;
        }
      } else {
        // Update existing notification instead of adding duplicate
        state.notificationListData[existingIndex] = action.payload;
      }
    },
    updateUnreadCount: (state) => {
      state.unreadCount = state.notificationListData.filter(
        (n) => n.status !== 'READ' && !n.readAt
      ).length;
    },
    resetNotificationState: (state) => {
      state.notificationDataLoading = false;
      state.notificationListData = [];
      state.notificationError = null;
      state.unreadCount = 0;
      state.fcmToken = null;
      state.notificationPermissionStatus = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Notifications
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.notificationDataLoading = true;
        state.notificationError = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.notificationDataLoading = false;
        state.notificationError = null;
        // For pagination: if page is 1, replace; otherwise append
        const newNotifications = action.payload.data || [];
        if (action.meta.arg.page === 1) {
          state.notificationListData = newNotifications;
        } else {
          // Append new notifications, avoiding duplicates
          const existingIds = new Set(state.notificationListData.map(n => n.id));
          const uniqueNewNotifications = newNotifications.filter(n => !existingIds.has(n.id));
          state.notificationListData = [...state.notificationListData, ...uniqueNewNotifications];
        }
        state.unreadCount = state.notificationListData.filter(
          (n) => n.status !== 'READ' && !n.readAt
        ).length;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.notificationDataLoading = false;
        state.notificationError = action.payload || 'Failed to fetch notifications';
      });

    // Update Notification Status
    builder
      .addCase(updateNotificationStatus.pending, (state) => {
        state.notificationDataLoading = true;
      })
      .addCase(updateNotificationStatus.fulfilled, (state, action) => {
        state.notificationDataLoading = false;
        const updatedNotification = action.payload.data;
        const index = state.notificationListData.findIndex(
          (n) => n.id === updatedNotification.id
        );
        if (index !== -1) {
          state.notificationListData[index] = updatedNotification;
        }
        state.unreadCount = state.notificationListData.filter(
          (n) => n.status !== 'READ' && !n.readAt
        ).length;
      })
      .addCase(updateNotificationStatus.rejected, (state, action) => {
        state.notificationDataLoading = false;
        state.notificationError = action.payload || 'Failed to update notification status';
      });

    // Update Notification Status Bulk
    builder
      .addCase(updateNotificationStatusBulk.pending, (state) => {
        state.notificationDataLoading = true;
      })
      .addCase(updateNotificationStatusBulk.fulfilled, (state) => {
        state.notificationDataLoading = false;
        // Update all notifications in the list
        state.notificationListData = state.notificationListData.map((n) => {
          if (n.status !== 'READ' && !n.readAt) {
            return { ...n, status: 'READ' as const, readAt: new Date().toISOString() };
          }
          return n;
        });
        state.unreadCount = 0;
      })
      .addCase(updateNotificationStatusBulk.rejected, (state, action) => {
        state.notificationDataLoading = false;
        state.notificationError = action.payload || 'Failed to update notifications status';
      });

    // Save Device Token
    builder
      .addCase(saveDeviceToken.pending, (state) => {
        // No loading state needed for token save
      })
      .addCase(saveDeviceToken.fulfilled, (state) => {
        // Token saved successfully
      })
      .addCase(saveDeviceToken.rejected, (state, action) => {
        state.notificationError = action.payload || 'Failed to save device token';
      });
  },
});

export const {
  setFcmToken,
  setNotificationPermissionStatus,
  addNotification,
  updateUnreadCount,
  resetNotificationState,
} = notificationSlice.actions;

export default notificationSlice.reducer;

