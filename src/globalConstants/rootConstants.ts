export const STORAGE_KEY = 'vfs';
import { Platform } from 'react-native';

//const base_URL = 'https://api.visaforsuccess.com/api';
const base_URL ='https://devapi.visaforsuccess.com/api'
//const base_URL = 'http://192.168.1.80:5001/api'

export const rootConstants = Object.freeze({
  TEST_URL: `${base_URL}`,
  LOGIN_URL: `${base_URL}/auth/signin`,
  GOOGLE_LOGIN_URL: `${base_URL}/auth/google/mobile-login`,
  REFERESH_TOKEN: `${base_URL}/auth/refresh-access-token`,
  VISA_APPLICATION_URL: `${base_URL}/visa/application`,
  VISA_APPLICATION_LATEST_PROGRESS_URL: `${base_URL}/visa/application/latest-progress/me`,
  DASHBOARD_OVERVIEW_URL: `${base_URL}/dashboard-view/applicant/overview`,
  USER_URL: `${base_URL}/user/me`,
  COUNTRY_URL: `${base_URL}/country`,
  SIGNUP_URL: `${base_URL}/auth/mobile/signup`,
  VISA_TYPE_URL: `${base_URL}/visa/type`,
  UPLOAD_URL: `${base_URL}/document/single-upload`,
  COLLEGE_URL: `${base_URL}/college`, 
  STATE_URL: `${base_URL}/state`,
  UNIVERSITIES_URL: `${base_URL}/university`,
  COURSE_URL: `${base_URL}/course`,
  BILATERAL_VISA_RULE: `${base_URL}/visa/bilateral-visa-rule`,
  IMAGE_UPLOAD: `${base_URL}/document-v3/document/upload`,
  DOCUMENT_URL: `${base_URL}/document-v3`,
  COMMENT_URL: `${base_URL}/comment`,
  VISA_APPLICATION_COMMENT_URL: `${base_URL}/visa/application/comment`,
  VISA_APPLICATION_DOCUMENT_UPLOAD_URL: `${base_URL}/visa/application/document/upload`,
  NOTIFICATION_URL: `${base_URL}/notification`,
  NOTIFICATION_UPDATE_STATUS_URL: `${base_URL}/notification/status/{id}`,
  NOTIFICATION_UPDATE_STATUS_BULK_URL: `${base_URL}/notification/update-status-bulk`,
  SAVE_DEVICE_TOKEN_URL: `${base_URL}/auth/save-device-token`,
  SEND_EMAIL_OTP_URL: `${base_URL}/auth/forgot-password-otp`,
  VERIFY_EMAIL_OTP_URL: `${base_URL}/auth/verify-otp`,
  RESET_PASSWORD_URL: `${base_URL}/auth/reset-password`,
  INVOICE_URL: `${base_URL}/payment/invoice/applicant`,
  INVOICE_DETAIL_URL: `${base_URL}/payment/invoice`,
  PAYMENT_TRANSACTION_INITIATE_URL: `${base_URL}/payment/transaction/invoice`,
  PAYMENT_TRANSACTION_UPDATE_URL: `${base_URL}/payment/transaction/transaction`,
  APPOINTMENT_URL: `${base_URL}/visa/appointment`,
  APPOINTMENT_INFO_URL: `${base_URL}/visa/appointment/info/me`,
  CHANGE_PASSWORD_URL: `${base_URL}/settings/change-password`
});
// 'http://192.168.1.72:5000/api/document/single-upload',