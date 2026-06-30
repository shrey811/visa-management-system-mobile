export interface NotificationStateType {
  notificationDataLoading: boolean;
  notificationListData: INotification[];
  notificationError: string | null;
  unreadCount: number;
  fcmToken: string | null;
  notificationPermissionStatus: 'granted' | 'denied' | 'undetermined' | null;
}

export interface INotification {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
  deletedBy: string | null;
  title: string;
  message: string;
  link: string | null;
  type: 'PUSH' | 'EMAIL' | 'SMS';
  status: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED' | 'READ';
  readAt: string | null;
}

export interface NotificationApiResponse {
  statusCode: number;
  message: string;
  data: INotification[];
  meta: {
    limit: number;
    total: number;
    page_total: number;
    total_pages: number;
    next: string | null;
    page: number;
    previous: string | null;
  };
  timestamp: string;
}

export interface UpdateNotificationStatusResponse {
  statusCode: number;
  message: string;
  data: INotification;
  timestamp: string;
}

export interface UpdateNotificationStatusBulkResponse {
  statusCode: number;
  message: string;
  data: {
    updated: number;
  };
  timestamp: string;
}

export interface SaveDeviceTokenPayload {
  deviceToken: string;
  deviceType: 'ANDROID' | 'IOS' | 'WEB';
  userId: string;
}

