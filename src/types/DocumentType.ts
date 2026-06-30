export interface Document {
    id: string;
    document: string;
    uploadedDate: string;
    type: string;
    size: number;
    status: string;
}

export interface DocumentApiResponse {
    statusCode: number;
    message: string;
    data: Document[];
    meta: {
        limit: number;
        total: number;
        page_total: number;
        total_pages: number;
        next: null | string;
        page: number;
        previous: null | string;
    };
}

export interface DocumentOverviewData {
    totalDocuments: {
        count: number;
        description: string;
    };
    pending: {
        count: number;
        description: string;
    };
    approved: {
        count: number;
        description: string;
    };
    rejected: {
        count: number;
        description: string;
    };
}

export interface DocumentOverviewResponse {
    statusCode: number;
    message: string;
    data: DocumentOverviewData;
    timestamp: string;
}

export interface DocumentPreview {
    status: string;
    fileUrl: string;
}

export interface DocumentInformation {
    documentName: string;
    fileType: string;
    fileSize: number;
    uploadedDate: string;
}

export interface DocumentInfoData {
    documentPreview: DocumentPreview;
    documentInformation: DocumentInformation;
}

export interface DocumentInfoResponse {
    statusCode: number;
    message: string;
    data: DocumentInfoData;
    timestamp: string;
}

export interface DocumentStateType {
    documentListData: DocumentApiResponse | null;
    documentListLoading: boolean;
    documentOverviewData: DocumentOverviewResponse | null;
    documentOverviewLoading: boolean;
    documentInfoData: DocumentInfoResponse | null;
    documentInfoLoading: boolean;
    remainingDocumentsData: any;
    remainingDocumentsLoading: boolean;
    uploadDocumentLoading: boolean;
    uploadDocumentError: string | null;
    uploadDocumentData: any;
}
