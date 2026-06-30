export interface DashboardMyApplications {
  total: number;
  inReviewTotal: number;
  approvedTotal: number;
}

export interface DashboardNextAppointment {
  date: string | null;
  time: string | null;
  location: string | null;
}

export interface DashboardOutstandingFees {
  total: string | null;
  unpaidInvoices: number;
}

export interface DashboardOverviewData {
  myApplications: DashboardMyApplications;
  nextAppointment: DashboardNextAppointment;
  pendingDocuments: number;
  outstandingFees: DashboardOutstandingFees;
  unreadMessages: number;
}

export interface DashboardOverviewResponse {
  statusCode: number;
  timestamp: string;
  message: string;
  data: DashboardOverviewData;
}

export interface DashboardStateType {
  overviewLoading: boolean;
  overviewData: DashboardOverviewResponse | null;
  overviewError: string | null;
}
