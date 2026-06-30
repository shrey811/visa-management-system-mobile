import React from 'react';



// AuthNavigator.tsx
import { AppStackParamList } from '../services/types';

import Documents from '../screens/App/Documents/Documents';
import Profile from '../screens/App/Profile';
import Support from '../screens/App/Support/Support';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import VisaApplicationForm from '../screens/App/VisaApplication/VisaApplicationForm';
import ApplicationInformation from '../screens/App/VisaApplication/Travel/ApllicationInformation';
import TravelDatePlans from '../screens/App/VisaApplication/Travel/TravelDatePlans';
import PassportInformationScreen from '../screens/App/VisaApplication/Travel/PassportInformationScreen';
import StudentApplicationInformation from '../screens/App/VisaApplication/Student/StudentApllicationInformation';
import StudentPassportInformationScreen from '../screens/App/VisaApplication/Student/StudentPassportInformationScreen';
import DegreeRequirementScreen from '../screens/App/VisaApplication/Student/DegreeRequirementScreen';
import VisaAdditionalInfoScreen from '../screens/App/VisaApplication/Travel/VisaAdditionalInfoScreen';
import RelativesLivingAbroadScreen from '../screens/App/VisaApplication/Travel/RelativesLivingAbroadScreen';
import TravelHistoryScreen from '../screens/App/VisaApplication/Travel/TravelHistoryScreen';
import ReviewApplicationScreen from '../screens/App/VisaApplication/Travel/ReviewApplicationScreen';
import StudentRiskInformationScreen from '../screens/App/VisaApplication/Student/StudentRiskInformationScreen';
import CollegeInformationScreen from '../screens/App/VisaApplication/Student/CollegeInformationScreen';
import TravelHistoryStudentScreen from '../screens/App/VisaApplication/Student/TravelHistoryStudentScreen';
import RelativesLivingAbroadStudentScreen from '../screens/App/VisaApplication/Student/RelativesLivingAbroadStudentScreen';
import DocumentCollectionScreen from '../screens/App/VisaApplication/Student/DocumentCollectionScreen';
import ReviewStudentApplicationScreen from '../screens/App/VisaApplication/Student/ReviewApplicationScreen';
import ApplicationDetails from '../screens/App/VisaApplicationDetails/ApplicationDetails';
import VisaApplicationDetails from '../screens/App/VisaApplicationDetails/VisaApplicationDetails';
import DocumentInformation from '../screens/App/Documents/DocumentInformation';
import FAQScreen from '../screens/App/Support/FAQScreen';
import SupportCenterScreen from '../screens/App/Support/SupportCenterScreen';
import VisaApplicationComment from '../screens/App/VisaApplicationDetails/VisaApplicationComment';
import AppointmentsScreen from '../screens/App/Appointments/AppointmentsScreen';
import AppointmentDetailScreen from '../screens/App/Appointments/AppointmentDetailScreen';
import DashboardScreen from '../screens/App/Dashboard/DashboardScreen';
import NotificationsScreen from '../screens/App/Notifications/NotificationsScreen';
import InvoicesScreen from '../screens/App/Invoices/InvoicesScreen';
import InvoiceDetailScreen from '../screens/App/Invoices/InvoiceDetailScreen';
import PendingPaymentScreen from '../screens/App/Invoices/PendingPaymentScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();


const AppNavigator = () => {
    return (
        <Stack.Navigator
            id={undefined}
            screenOptions={{
                headerShown: false,
                animation: 'fade', // or 'slide_from_right' / 'slide_from_bottom'
                animationTypeForReplace: 'push',
            }}
        >
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="PassportInformation" component={PassportInformationScreen} />
            <Stack.Screen name="VisaApplicationForm" component={VisaApplicationForm} />
            <Stack.Screen name="Appointments" component={AppointmentsScreen} />
            <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} />
            <Stack.Screen name="ApplicationDetails" component={ApplicationDetails} />
            <Stack.Screen name="Documents" component={Documents} />
            <Stack.Screen name="Support" component={Support} />
            <Stack.Screen name="Profile" component={Profile} />
            <Stack.Screen name="ApplicationInformation" component={ApplicationInformation} />
            <Stack.Screen name="TravelDatePlans" component={TravelDatePlans} />
            <Stack.Screen name="StudentApplicationInformation" component={StudentApplicationInformation} />
            <Stack.Screen name="StudentPassportInformationScreen" component={StudentPassportInformationScreen} />
            <Stack.Screen name="DegreeRequirementScreen" component={DegreeRequirementScreen} />
            <Stack.Screen name="VisaAdditionalInfo" component={VisaAdditionalInfoScreen} />
            <Stack.Screen name="RelativesLivingAbroad" component={RelativesLivingAbroadScreen} />
            <Stack.Screen name="TravelHistory" component={TravelHistoryScreen} />
            <Stack.Screen name="ReviewApplication" component={ReviewApplicationScreen} />
            <Stack.Screen name="StudentRiskInformation" component={StudentRiskInformationScreen} />
            <Stack.Screen name="CollegeInformation" component={CollegeInformationScreen} />
            <Stack.Screen name="RelativesLivingAbroadStudent" component={RelativesLivingAbroadStudentScreen} />
            <Stack.Screen name="TravelHistoryStudent" component={TravelHistoryStudentScreen} />
            <Stack.Screen name="DocumentCollection" component={DocumentCollectionScreen} />
            <Stack.Screen name="ReviewStudentApplication" component={ReviewStudentApplicationScreen} />
            <Stack.Screen name="VisaApplicationDetails" component={VisaApplicationDetails} />
            <Stack.Screen name="DocumentInformation" component={DocumentInformation} />
            <Stack.Screen name="FAQScreen" component={FAQScreen} />
            <Stack.Screen name="SupportCenterScreen" component={SupportCenterScreen} />
            <Stack.Screen name="VisaApplicationComment" component={VisaApplicationComment} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="Invoices" component={InvoicesScreen} />
            <Stack.Screen name="InvoiceDetail" component={InvoiceDetailScreen} />
            <Stack.Screen name="PendingPayment" component={PendingPaymentScreen} />


        </Stack.Navigator>

    );
};

export default AppNavigator;
