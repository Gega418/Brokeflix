import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { API_URL } from "../api";

const AuthContext = createContext(null);

const readSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readSavedUser);
  const [modal, setModal] = useState(null);

  const openModal = useCallback((type, message) => {
    setModal({ type, message });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("user", JSON.stringify(user));
      } else {
        localStorage.removeItem("user");
      }
    } catch (err) {
      console.error("Failed to sync user with localStorage:", err);
    }
  }, [user]);

  const submitAuthForm = useCallback(
    async (e, endpoint, onSuccess) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch(`${API_URL}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (response.ok) {
          e.target.reset();
          onSuccess(result);
        } else {
          openModal("error", result.message || "Something went wrong");
        }
      } catch (error) {
        console.error("Auth request failed:", error);
        openModal("error", "couldnt find server");
      }
    },
    [openModal],
  );

  const registerUser = useCallback(
    async (e, navigate) => {
      await submitAuthForm(e, "/api/register", () => {
        openModal("success", "Registered Successfully");
        if (navigate) {
          navigate("/login");
        }
      });
    },
    [openModal, submitAuthForm],
  );

  const loginUser = useCallback(
    async (e, navigate) => {
      await submitAuthForm(e, "/api/login", (result) => {
        setUser(result.user);
        openModal("success", "Login successfully");
        if (navigate) {
          navigate("/");
        }
      });
    },
    [openModal, submitAuthForm],
  );

  const logout = useCallback(() => {
    setUser(null);
    openModal("success", "Logged out from your user");
  }, [openModal]);

  const value = useMemo(
    () => ({
      user,
      registerUser,
      loginUser,
      logout,
      modal,
      openModal,
      closeModal,
    }),
    [user, registerUser, loginUser, logout, modal, openModal, closeModal],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};

export { AuthContext, AuthProvider };
