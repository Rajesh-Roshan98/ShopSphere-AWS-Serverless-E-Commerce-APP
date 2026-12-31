import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, signUpUser, confirmUserSignUp, logoutUser } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem("shopsphere_auth_user");
    return saved ? JSON.parse(saved) : null;
  });

  const decodeJwtPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
  } catch {
    return null;
  }
};

  const login = async (credentials) => {
    const result = await loginUser(credentials);
    const claims = decodeJwtPayload(result.idToken) || {};
    const authUser = {
      sub: claims.sub || "",
      email: claims.email || result.email,
      name: claims.name || (claims.email || result.email).split("@")[0],
      emailVerified: Boolean(claims.email_verified),
      exp: claims.exp || null,
    };
    sessionStorage.setItem("shopsphere_id_token", result.idToken);
    if (result.accessToken) {
      sessionStorage.setItem("shopsphere_access_token", result.accessToken);
    }
    sessionStorage.setItem("shopsphere_auth_user", JSON.stringify(authUser));
    setUser(authUser);
    return result;
  };

  const register = async (payload) => signUpUser(payload);
  const confirmRegistration = async (payload) => confirmUserSignUp(payload);

  const clearSession = () => {
    sessionStorage.removeItem("shopsphere_id_token");
    sessionStorage.removeItem("shopsphere_access_token");
    sessionStorage.removeItem("shopsphere_auth_user");
    setUser(null);
  };

  const logout = async () => {
    const accessToken = sessionStorage.getItem("shopsphere_access_token");
    await logoutUser(accessToken);
    clearSession();
  };

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener("shopsphere:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("shopsphere:unauthorized", handleUnauthorized);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, register, confirmRegistration, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);