import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { rootConstants } from '../../globalConstants/rootConstants';
import { apiHandler } from '../../services/apiHandler';
import { InvoiceStateType, InvoiceListResponse, InvoiceDetailResponse } from '../../types/InvoiceType';

const { getRequest } = apiHandler;
const sliceName = 'invoice';

export interface FetchInvoicesParams {
  limit?: number;
  page?: number;
  characters?: string;
  filters?: string;
}

export const fetchInvoices = createAsyncThunk<
  InvoiceListResponse,
  FetchInvoicesParams | undefined,
  { rejectValue: string }
>(
  `${sliceName}/fetchInvoices`,
  async (params, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.characters) queryParams.append('characters', params.characters);
      if (params?.filters) queryParams.append('filters', params.filters);

      const url = `${rootConstants.INVOICE_URL}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await getRequest(url);
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch invoices');
    }
  }
);

export const fetchInvoiceDetail = createAsyncThunk<
  InvoiceDetailResponse,
  string,
  { rejectValue: string }
>(
  `${sliceName}/fetchInvoiceDetail`,
  async (invoiceId, { rejectWithValue }) => {
    try {
      const url = `${rootConstants.INVOICE_DETAIL_URL}/${invoiceId}`;
      const response = await getRequest(url);
      return response;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to fetch invoice details');
    }
  }
);

const initialState: InvoiceStateType = {
  invoiceListData: null,
  invoiceListLoading: false,
  invoiceListError: null,
  totalPayments: 0,
  pendingPayments: 0,
  successfulPayments: 0,
  invoiceDetailData: null,
  invoiceDetailLoading: false,
  invoiceDetailError: null,
};

const invoiceSlice = createSlice({
  name: sliceName,
  initialState,
  reducers: {
    clearInvoiceList: (state) => {
      state.invoiceListData = null;
      state.invoiceListError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.invoiceListLoading = true;
        state.invoiceListError = null;
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.invoiceListLoading = false;
        state.invoiceListData = action.payload;
        
        // Calculate payment statistics
        const invoices = action.payload.data || [];
        let total = 0;
        let pending = 0;
        let successful = 0;

        invoices.forEach((invoice) => {
          const amount = parseFloat(invoice.totalAmount) || 0;
          total += amount;
          
          if (invoice.status === 'Pending') {
            pending += amount;
          } else if (invoice.status === 'Paid' || invoice.status === 'Completed') {
            successful += amount;
          }
        });

        state.totalPayments = total;
        state.pendingPayments = pending;
        state.successfulPayments = successful;
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        state.invoiceListLoading = false;
        state.invoiceListError = action.payload || 'Failed to fetch invoices';
      });

    // Fetch Invoice Detail
    builder
      .addCase(fetchInvoiceDetail.pending, (state) => {
        state.invoiceDetailLoading = true;
        state.invoiceDetailError = null;
      })
      .addCase(fetchInvoiceDetail.fulfilled, (state, action) => {
        state.invoiceDetailLoading = false;
        state.invoiceDetailData = action.payload;
      })
      .addCase(fetchInvoiceDetail.rejected, (state, action) => {
        state.invoiceDetailLoading = false;
        state.invoiceDetailError = action.payload || 'Failed to fetch invoice details';
      });
  },
});

export const { clearInvoiceList } = invoiceSlice.actions;
export default invoiceSlice.reducer;

