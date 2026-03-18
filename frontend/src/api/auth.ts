import request from "../utils/request";

export const loginApi = (data: { username: string; password: string }) => {
  return request.post("/login", data);
};

export const registerApi = (data: {
  email: string;
  code: string;
  username: string;
  password: string;
}) => {
  return request.post("/register", data);
};

export const sendCodeApi = (data: { email: string }) => {
  return request.post("/email/send-code", data);
};

export const meApi = () => {
  return request.get("/me");
};