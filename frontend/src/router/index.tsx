import { createHashRouter } from "react-router-dom";
import Layout from "../components/Layout";
import AdminRoute from "../components/AdminRoute";

import ChallengeListPage from "../pages/ChallengeListPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ScoreboardPage from "../pages/ScoreboardPage";
import AdminPage from "../pages/AdminPage";

const router = createHashRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { path: "/", element: <ChallengeListPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/scoreboard", element: <ScoreboardPage /> },
      {
        path: "/admin",
        element: (
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        ),
      },
    ],
  },
]);

export default router;