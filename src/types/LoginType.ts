export interface LoginStateType {
  loginDataLoading: boolean;
  loginListData: any[]; // or specific user object
  loginError: string | null;
  isLoggedIn: boolean;
  user: any | null; // replace `any` with a typed User model if available
}

export interface LoginDataType {
  access: string;
  refresh: string;
  firstname: string;
  email: string;
  password: string;
  role: string;
}