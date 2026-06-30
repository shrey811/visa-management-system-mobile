export interface VisaApplicationReference {
  id: string;
  visaApplicationDisplayId: string;
}

export interface Invoice {
  id: string;
  invoiceDisplayId: string;
  issueDate: string;
  dueDate: string;
  visaApplication: VisaApplicationReference;
  totalAmount: string;
  status: 'Pending' | 'Paid' | 'Failed' | 'Completed' | 'Canceled';
}

export interface InvoiceListMeta {
  limit: number;
  total: number;
  page?: number;
}

export interface InvoiceListResponse {
  statusCode: number;
  message: string;
  data: Invoice[];
  meta: InvoiceListMeta;
}

export interface Applicant {
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
}

export interface InvoiceItem {
  description: string;
  quantity: string;
  unitPrice: string;
  totalPrice: string;
}

export interface InvoiceDetail {
  id: string;
  invoiceDisplayId: string;
  applicant: Applicant;
  issueDate: string;
  dueDate: string;
  currency: string;
  status: 'Pending' | 'Paid' | 'Failed' | 'Completed' | 'Canceled';
  invoiceItems: InvoiceItem[];
  subTotalAmount: string;
  taxRate: string;
  taxAmount: string;
  totalAmount: string;
  paidAmount: number;
  totalDueAmount: number;
}

export interface InvoiceDetailResponse {
  statusCode: number;
  timestamp: string;
  message: string;
  data: InvoiceDetail;
}

export interface InvoiceStateType {
  invoiceListData: InvoiceListResponse | null;
  invoiceListLoading: boolean;
  invoiceListError: string | null;
  totalPayments: number;
  pendingPayments: number;
  successfulPayments: number;
  invoiceDetailData: InvoiceDetailResponse | null;
  invoiceDetailLoading: boolean;
  invoiceDetailError: string | null;
}

