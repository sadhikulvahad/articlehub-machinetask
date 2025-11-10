import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import type { RootState } from "../store/store";

function ProtectedRoute() {
  const {accessToken} = useSelector((state: RootState) => state.auth)

  return accessToken ? <Outlet /> : <Navigate to="/register" replace />;
}

export default ProtectedRoute;
