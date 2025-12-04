import { createContext, useState, useEffect, useContext } from "react";
import { getAccount } from "../services/apiService.js";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    setLoading(true);
    try {
      // Gọi API /account để check token hiện tại
      let res = await getAccount();
      if (res && res.EC === 0) {
        setUser(res.DT);
      }
    } catch (error) {
      console.log("User not logged in");
    }
    setLoading(false);
  };

  const loginContext = (userData, token) => {
    localStorage.setItem("accessToken", token);
    setUser(userData);
  };

  const logoutContext = () => {
    localStorage.removeItem("accessToken");
    setUser(null);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loginContext, logoutContext, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);