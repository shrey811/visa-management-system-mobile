export interface SignupStateType {
  signupDataLoading: boolean;
  signupListData: SignupDataType[];
}

export interface SignupDataType {
  firstName: string,
  middleName: string,
  lastName: string,
  email: string,
  contact: string,
  password: string,
  confirmPassword: string,
  gender: string,
  dateOfBirth: string
}