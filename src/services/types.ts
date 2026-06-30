// types.ts
export type AuthStackParamList = {
    Login: undefined;
    Signup: undefined;
    ForgotPassword: undefined;
    SignUpStep: {
        signupData: {
            email: string;
            password: string;
            confirmPassword: string;
        };
    };
    Dashboard: undefined;
};

export type AppStackParamList = {
    Dashboard: undefined;
    Support: undefined;
    Profile: undefined;
    Documents: undefined;
    Appointments: undefined;
    AppointmentDetail: {
        appointmentId: string;
    };
    ApplicationDetails: undefined;
    VisaApplicationForm: undefined;
    ApplicationInformation: undefined;
    TravelDatePlans: undefined;
    PassportInformation: undefined;
    StudentApplicationInformation: undefined;
    StudentPassportInformationScreen: undefined;
    DegreeRequirementScreen: undefined;
    VisaAdditionalInfo: undefined;
    RelativesLivingAbroad: undefined;
    TravelHistory: undefined;
    ReviewApplication: undefined;
    StudentRiskInformation: undefined;
    CollegeInformation: undefined;
    RelativesLivingAbroadStudent: undefined;
    TravelHistoryStudent: undefined;
    DocumentCollection: undefined;
    ReviewStudentApplication: undefined;
    VisaApplicationDetails: {
        applicationId: string;
    };
    DocumentInformation: {
        documentId?: string;
        isRemaining?: boolean;
        remainingDoc?: {
            documentTypeId: string;
            visaApplicationId: string;
            documentTypeName: string;
            documentTypeDescription?: string;
        };
    };
    FAQScreen: undefined;
    SupportCenterScreen: undefined;
    VisaApplicationComment: {
        applicationId: string;
    };
    Notifications: undefined;
    Invoices: undefined;
    InvoiceDetail: {
        invoiceId: string;
    };
    PendingPayment: {
        invoiceId: string;
    };

};
