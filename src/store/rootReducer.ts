import { combineReducers } from "redux";
import { PURGE } from 'redux-persist';

// Slices
import testReducers from "./slices/testSlice";
import loginReducers from "./slices/loginSlice";
import signupReducers from "./slices/signupSlice";

// Types
import { TestStateType } from "../types/TestType";
import { LoginStateType } from "../types/LoginType";
import { SignupStateType } from "../types/SignupType";
import visaApplicationReducers from "./slices/visaApplication";
import { VisaApplicationtStateType } from "../types/VIsaApplication";
import countryReducers from "./slices/country";
import { CountryStateType } from "../types/CountryType";
import visaTypeReducers from "./slices/visaTypeSlice";
import { VisaTypeStateType } from "../types/VisaType";
import stateReducers from "./slices/state";
import { StateType } from "../types/StateType";
import bilateralVisaRuleReducers from "./slices/bilateralVisaRule";
import { BilateralVisaRuleStateType } from "../types/BilateralVisaRule";
import documentReducers from "./slices/documentSlice";
import { DocumentStateType } from "../types/DocumentType";
import commentReducers from "./slices/commentSlice";
import { CommentStateType } from "../types/CommentType";
import dashboardReducers from "./slices/dashboardSlice";
import { DashboardStateType } from "../types/DashboardType";
import notificationReducers from "./slices/notificationSlice";
import { NotificationStateType } from "../types/NotificationType";
import invoiceReducers from "./slices/invoiceSlice";
import { InvoiceStateType } from "../types/InvoiceType";
import appointmentReducers from "./slices/appointmentSlice";
import { AppointmentStateType } from "../types/AppointmentType";


const appReducer = combineReducers({
  test: testReducers,
  login: loginReducers,
  signup: signupReducers,
  visaapplication: visaApplicationReducers,
  country: countryReducers,
  visaType: visaTypeReducers,
  state: stateReducers,
  bilateralvisatype: bilateralVisaRuleReducers,
  document: documentReducers,
  comment: commentReducers,
  dashboard: dashboardReducers,
  notification: notificationReducers,
  invoice: invoiceReducers,
  appointment: appointmentReducers,
});

export interface RootReducerType {
  test: TestStateType;
  login: LoginStateType;
  signup: SignupStateType;
  visaapplication: VisaApplicationtStateType,
  country: CountryStateType,
  visaType: VisaTypeStateType,
  state: StateType,
  bilateralvisatype: BilateralVisaRuleStateType,
  document: DocumentStateType,
  comment: CommentStateType,
  dashboard: DashboardStateType,
  notification: NotificationStateType,
  invoice: InvoiceStateType,
  appointment: AppointmentStateType,
}




const rootReducer = (
  state: RootReducerType | undefined,
  action: { type: string }
) => {
  let tempState = state;
  if (action.type === PURGE) {
    tempState = undefined;
  }
  return appReducer(tempState, action);
};

export { rootReducer };

