// components/ProtectedRoute.js
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, allowedKey }) => {
  const isAllowed = sessionStorage.getItem(allowedKey) === "true";

  return isAllowed ? children : <Navigate to="/forgotPassword" replace />;
};

export default ProtectedRoute;
