export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export const ROLES = `${BASE_URL}/roles`;
export const PERMISSIONS = `${BASE_URL}/permissions`;
export const USERS = `${BASE_URL}/users`;
export const PROVINCES = `${BASE_URL}/provinces`;
export const CITIES = `${BASE_URL}/cities`;
export const STUDENTS = `${BASE_URL}/students`;
export const ADDSTUDENT = `${BASE_URL}/students/addstudent`;
export const STUDYPROGRAMS = `${BASE_URL}/students/degreeid`;
export const LOCATIONS = `${BASE_URL}/students/convocationid`;
export const IMPORTS = `${BASE_URL}/students/import`;
export const BLOCKS = `${BASE_URL}/students/block`;
export const IMPORTSSTAFF = `${BASE_URL}/staff/import`;

// auth
export const VERIFY_EMAIL = `${BASE_URL}/auth/verify`;
export const VERIFY_TOKEN = `${BASE_URL}/auth/verifyToken`;
export const VERIFY_RESET_TOKEN = `${BASE_URL}/auth/verifyResetToken`;
export const LOGIN = `${BASE_URL}/auth/login`;
export const CHECK_AUTH = `${BASE_URL}/users/checkAuth`;
export const FORGOT_PASSWORD = `${BASE_URL}/auth/forgotPassword`;
export const RESET_PASSWORD = `${BASE_URL}/auth/resetPassword`;
export const CHANGE_PASSWORD = `${BASE_URL}/users/changePassword`;
export const PROFILE_INFO = `${BASE_URL}/users/profile`;
export const USER_PAGEDATA = `${BASE_URL}/users/pagedata`;
export const PROVINCE = `${BASE_URL}/provinces`;
export const LOCATION = `${BASE_URL}/locations`;
export const CONVOCATIONS = `${BASE_URL}/convocation`;
export const STAFF = `${BASE_URL}/staff`;
export const Departments = `${BASE_URL}/departments`;
export const DESIGNATIONS = `${BASE_URL}/designations`;
export const STAFF_ROLES = `${BASE_URL}/staff-roles`;
export const INVITE_STAFF = `${BASE_URL}/convocation-location-participation`;

// Token
export const GENERATE_TOKEN = `${BASE_URL}/token_generator`;
