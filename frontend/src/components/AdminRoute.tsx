import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { meApi } from "../api/auth";

type Props = {
  children: React.ReactNode;
};

export default function AdminRoute({ children }: Props) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        setIsAdmin(false);
        return;
      }

      try {
        const res = await meApi();
        setIsAdmin(res.data.role === "admin");
      } catch {
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center text-zinc-400">
        Checking permissions...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}