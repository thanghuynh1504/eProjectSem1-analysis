import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AUTH_CHANGED_EVENT,
  clearStoredUser,
  getStoredUser,
  saveAuthFromPayload,
  updateStoredUser,
} from "../services/authStorage";

export const AuthContext = createContext();
export const UserInfoContext = AuthContext;

const API_BASE = "http://127.0.0.1:8000/api";

const EMPTY_USER = {
  id: null,
  name: null,
  email: null,
  phone: null,
  role: null,
  role_id: null,
  token: null,
};

function getSafeStoredUser() {
  return { ...EMPTY_USER, ...(getStoredUser() || {}) };
}

function roleIdFromName(role) {
  if (role === "admin") return 1;
  if (role === "customer") return 2;
  if (role === "lawyer") return 3;
  return null;
}

export default function UserInfoProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(getSafeStoredUser());

  useEffect(() => {
    const syncAuth = () => {
      setUser(getSafeStoredUser());
    };

    window.addEventListener("storage", syncAuth);
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
    };
  }, []);

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const date = new Date(`1970-01-01T${timeStr}`);
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatDate = (dateTimeStr) => {
    if (!dateTimeStr) return "";
    const date = new Date(dateTimeStr);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  function saveUserInfo(arg1, arg2, arg3) {
    // Tương thích code cũ: saveUserInfo(name, role, token)
    // Và tương thích code mới: saveUserInfo(payload)
    let normalized;

    if (typeof arg1 === "object" && arg1 !== null && arg2 === undefined) {
      normalized = saveAuthFromPayload(arg1);
    } else {
      normalized = saveAuthFromPayload({
        token: arg3 || "",
        user: {
          name: arg1 || "",
          role: { RoleName: arg2 || "" },
          role_id: roleIdFromName(arg2),
        },
      });
    }

    setUser(getSafeStoredUser());
    return normalized;
  }

  function updateUserinfo(arg1, arg2) {
    // Tương thích code cũ: updateUserinfo(name, role)
    // Và code mới: updateUserinfo({ ...patch })
    let updated;

    if (typeof arg1 === "object" && arg1 !== null && arg2 === undefined) {
      updated = updateStoredUser(arg1);
    } else {
      updated = updateStoredUser({
        name: arg1 ?? null,
        role: arg2 ?? null,
        role_id: roleIdFromName(arg2),
      });
    }

    setUser(getSafeStoredUser());
    return updated;
  }

  function removeUserInfo() {
    clearStoredUser();
    setUser({ ...EMPTY_USER });
  }

  async function handleLogout(e) {
    if (e?.preventDefault) e.preventDefault();

    const currentUser = getSafeStoredUser();

    try {
      if (currentUser?.token) {
        await fetch(`${API_BASE}/logout`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${currentUser.token}`,
          },
        });
      }
    } catch (error) {
      console.log("Logout request failed, clearing session anyway.", error);
    } finally {
      removeUserInfo();
      navigate("/");
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        saveUserInfo,
        updateUserinfo,
        removeUserInfo,
        handleLogout,
        navigate,
        formatTime,
        formatDate,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}