import { axiosClient } from "../apiClient";

const url = "/auth";

export type AccountRole = "USER" | "COMPANY";

type AuthProfile = {
  id: string;
  username: string;
  email: string;
  role: AccountRole | null;
  gAuth: boolean;
};

type SignInCredentials = {
  email: string;
  password: string;
};

type SignUpCredentials = SignInCredentials & {
  username: string;
  role: AccountRole;
};

type AuthSession = { token: string };

export function getAuthProfile() {
  return axiosClient.get<AuthProfile>(`${url}/profile`);
}

export function getAuthProfileWithID({ id }: { id: string }) {
  return axiosClient.get<Pick<AuthProfile, "id" | "username" | "role">>(`${url}/getUser/${encodeURIComponent(id)}`);
}

export function deleteUser() {
  return axiosClient.delete(`${url}/delete`);
}

export function updateUserRole(data: { role: AccountRole }) {
  return axiosClient.post<AuthSession>(`${url}/updaterole`, data);
}

export function updateUserName(data: { username: string }) {
  return axiosClient.post<AuthProfile>(`${url}/updateUserName`, data);
}

export function updateUserEmail(data: { email: string }) {
  return axiosClient.post<AuthProfile>(`${url}/updateEmail`, data);
}

export function updateUserPassword(data: { oldPassword: string; newPassword: string }) {
  return axiosClient.post(`${url}/updatePassword`, data);
}

export function signin(data: SignInCredentials) {
  return axiosClient.post<AuthSession>(`${url}/signin`, data);
}

export function signup(data: SignUpCredentials) {
  return axiosClient.post(`${url}/signup`, data);
}
