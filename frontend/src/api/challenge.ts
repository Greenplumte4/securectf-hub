import request from "../utils/request";

export const getChallengesApi = () => {
  return request.get("/challenges");
};

export const getAdminChallengesApi = () => {
  return request.get("/admin/challenges");
};

export const createChallengeApi = (data: {
  title: string;
  description: string;
  category: string;
  hint: string;
  flag: string;
  score: number;
}) => {
  return request.post("/admin/challenges", data);
};

export const toggleChallengeVisibilityApi = (id: number) => {
  return request.put(`/admin/challenges/${id}/toggle`);
};

export const deleteChallengeApi = (id: number) => {
  return request.delete(`/admin/challenges/${id}`);
};