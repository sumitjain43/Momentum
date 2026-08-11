import axios from "axios";

export const apiClient = axios.create({
  baseURL: "/api",
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json"
  }
});

const streakResources = ["/tasks", "/habits", "/goals"];

function shouldRefreshActivity(config) {
  const method = config?.method?.toLowerCase();
  if (!["post", "patch", "delete"].includes(method)) return false;
  return streakResources.some((resource) => config?.url === resource || config?.url?.startsWith(`${resource}/`));
}

apiClient.interceptors.response.use(
  (response) => {
    if (typeof window !== "undefined" && shouldRefreshActivity(response.config)) {
      window.dispatchEvent(new CustomEvent("momentum:activity-updated"));
    }
    return response;
  },
  (error) => {
    const details = error.response?.data?.errors?.flat?.() || [];
    const detailText = details
      .map((detail) => (typeof detail === "string" ? detail : Object.values(detail).flat().join(" ")))
      .filter(Boolean)
      .join(" ");
    const message = [error.response?.data?.message || error.message || "Request failed.", detailText].filter(Boolean).join(" ");
    return Promise.reject(new Error(message));
  }
);
