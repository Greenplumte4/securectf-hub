import request from "../utils/request";

export const getScoreboardApi = () => {
  return request.get("/scoreboard");
};