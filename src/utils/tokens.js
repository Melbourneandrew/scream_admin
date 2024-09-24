export const getAuthToken = () =>
  localStorage.getItem("authToken");

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("authToken", token);
  } else {
    localStorage.removeItem("authToken");
  }
};
