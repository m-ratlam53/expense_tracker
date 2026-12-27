export const getToken = () => localStorage.getItem("token");

export const saveSession = (user, token) => {
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("token", token);
};

// Returns null without a token, so sessions from before tokens existed must log in again.
export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user && getToken() ? JSON.parse(user) : null;
};

export const clearSession = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  // Written by older versions of the app
  localStorage.removeItem("userId");
  localStorage.removeItem("userEmail");
};
