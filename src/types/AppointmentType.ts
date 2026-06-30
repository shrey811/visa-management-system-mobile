export interface AppointmentDateTime {
    date: string;
    time: string;
}

export interface Appointment {
    id: string;
    appointment: string;
    dateTime: AppointmentDateTime;
    location: string;
    status: string;
}

export interface AppointmentApiResponse {
    statusCode: number;
    message: string;
    data: Appointment[];
    timestamp?: string;
}

export interface AppointmentOverviewData {
    pendingAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
}

export interface AppointmentOverviewResponse {
    statusCode: number;
    message: string;
    data: AppointmentOverviewData;
    timestamp: string;
}

export interface AppointmentDetailData {
    id: string;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    updatedBy: string;
    deletedBy: string | null;
    appointmentDate: string;
    appointmentTime: string;
    appointmentType: string;
    appointmentStatus: string;
    appointmentNotes: string;
}

export interface AppointmentDetailResponse {
    statusCode: number;
    timestamp: string;
    message: string;
    data: AppointmentDetailData;
}

export interface AppointmentOfficeData {
    appointmentDetails: {
        applicantName: string;
        appointmentType: string;
        status: string;
        visaType: string;
        country: string;
    };
    affiliatedApplication: {
        emailAddress: string;
        phoneNumber: string;
        gender: string;
        dateOfBirth: string;
        age: number;
    };
    appointmentInsights: {
        interviewOffice: string;
        dateAndTime: string;
    };
    processingInformation: {
        assignedCounsellor: string;
        documentOfficer: string;
        applicationOfficer: string;
    };
    completenessScore: string;
}

export interface AppointmentOfficeResponse {
    statusCode: number;
    message: string;
    data: AppointmentOfficeData;
    timestamp?: string;
}

export interface AppointmentStateType {
    appointmentListData: AppointmentApiResponse | null;
    appointmentListLoading: boolean;
    appointmentOverviewData: AppointmentOverviewResponse | null;
    appointmentOverviewLoading: boolean;
    appointmentDetailData: AppointmentDetailResponse | null;
    appointmentDetailLoading: boolean;
    appointmentOfficeData: AppointmentOfficeResponse | null;
    appointmentOfficeLoading: boolean;
}

