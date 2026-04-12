import { createContext, useContext, useState, useCallback } from "react";

const UserDataContext = createContext(null);

export function UserDataProvider({ children }) {
  const [quizData, setQuizData] = useState(null);
  // Shared onboarding/profile data available to ALL features
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    career: "",
    level: "",
    skills: [],
    goals: [],
    industry: "",
    bio: "",
  });

  const updateProfile = useCallback((updates) => {
    setProfileData((prev) => ({ ...prev, ...updates }));
  }, []);

  // When quiz completes, also sync career+level into profileData
  const setQuizDataAndSync = useCallback((data) => {
    setQuizData(data);
    if (data?.career || data?.level) {
      setProfileData((prev) => ({
        ...prev,
        career: data.career || prev.career,
        level: data.level || prev.level,
      }));
    }
  }, []);

  return (
    <UserDataContext.Provider
      value={{
        quizData,
        setQuizData: setQuizDataAndSync,
        profileData,
        updateProfile,
      }}
    >
      {children}
    </UserDataContext.Provider>
  );
}

export function useUserData() {
  const context = useContext(UserDataContext);

  if (!context) {
    throw new Error("useUserData must be used inside UserDataProvider");
  }

  return context;
}
