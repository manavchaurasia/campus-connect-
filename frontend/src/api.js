const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");
const TOKEN_KEY = "campusconnect:token";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function getHeaders(isJson = true) {
  const token = getAuthToken();
  return {
    ...(isJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiRequest(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(!options.isFormData),
        ...options.headers,
      },
    });
    const json = await res.json().catch(() => ({
      success: false,
      message: `HTTP ${res.status}`,
    }));
    if (!res.ok && json.success !== false) {
      return { ...json, success: false, status: res.status };
    }
    return { ...json, status: res.status };
  } catch (error) {
    return {
      success: false,
      message: error?.message || "Unable to reach backend server",
    };
  }
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

// Auth
export async function apiLogin(email, password) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (res.success && res.token) {
    setAuthToken(res.token);
  }
  return res;
}

export async function apiRegister(userData) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
  if (res.success && res.token) {
    setAuthToken(res.token);
  }
  return res;
}

export function apiForgotPassword(email) {
  return apiRequest("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function apiGetMe() {
  return apiRequest("/auth/me");
}

export function apiUpdateMe(patch) {
  return apiRequest("/auth/me", {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

// Image Uploads (real XHR progress + Cloudinary deletion)
export function apiGetUploadStatus() {
  return apiRequest("/uploads/status");
}

export function apiUploadImage(file, folder = "general", onProgress) {
  return new Promise((resolve) => {
    const token = getAuthToken();
    const formData = new FormData();
    formData.append("image", file);
    formData.append("folder", folder);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/uploads/image`);
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === "function") {
        const pct = Math.round((event.loaded / event.total) * 100);
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && parsed.success) {
          resolve(parsed);
        } else {
          resolve({
            success: false,
            code: parsed.code,
            message: parsed.message || `Upload failed (${xhr.status})`,
          });
        }
      } catch {
        resolve({ success: false, message: "Invalid upload response from server" });
      }
    };

    xhr.onerror = () => {
      resolve({ success: false, message: "Network error during image upload" });
    };

    xhr.send(formData);
  });
}

export function apiDeleteImage(publicId) {
  return apiRequest("/uploads/image", {
    method: "DELETE",
    body: JSON.stringify({ publicId }),
  });
}

// Users / Directory / Clubs
export function apiGetUsers(params = {}) {
  return apiRequest(`/users${buildQuery(params)}`);
}

export function apiGetClubs() {
  return apiRequest("/users/clubs");
}

export function apiGetUserById(id) {
  return apiRequest(`/users/${id}`);
}

export function apiUpdateUserStatus(id, patch) {
  return apiRequest(`/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

// Posts
export function apiGetPosts(params = {}) {
  return apiRequest(`/posts${buildQuery(params)}`);
}

export function apiCreatePost(postData) {
  return apiRequest("/posts", {
    method: "POST",
    body: JSON.stringify(postData),
  });
}

export function apiUpdatePost(postId, patch) {
  return apiRequest(`/posts/${postId}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

export function apiToggleLike(postId) {
  return apiRequest(`/posts/${postId}/like`, { method: "PUT" });
}

export function apiToggleSavePost(postId) {
  return apiRequest(`/posts/${postId}/save`, { method: "PUT" });
}

export function apiAddComment(postId, text) {
  return apiRequest(`/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export function apiDeletePost(postId) {
  return apiRequest(`/posts/${postId}`, { method: "DELETE" });
}

// Events
export function apiGetEvents(params = {}) {
  return apiRequest(`/events${buildQuery(params)}`);
}

export function apiGetMyRegistrations() {
  return apiRequest("/events/my-registrations");
}

export function apiCreateEvent(eventData) {
  return apiRequest("/events", {
    method: "POST",
    body: JSON.stringify(eventData),
  });
}

export function apiDeleteEvent(eventId) {
  return apiRequest(`/events/${eventId}`, { method: "DELETE" });
}

export function apiRegisterEvent(eventId, teamData = {}) {
  return apiRequest(`/events/${eventId}/register`, {
    method: "POST",
    body: JSON.stringify(teamData),
  });
}

export function apiCancelEventRegistration(eventId) {
  return apiRequest(`/events/${eventId}/register`, { method: "DELETE" });
}

// Jobs / Placement
export function apiGetJobs(params = {}) {
  return apiRequest(`/jobs${buildQuery(params)}`);
}

export function apiGetMyApplications() {
  return apiRequest("/jobs/my-applications");
}

export function apiCreateJob(jobData) {
  return apiRequest("/jobs", {
    method: "POST",
    body: JSON.stringify(jobData),
  });
}

export function apiDeleteJob(jobId) {
  return apiRequest(`/jobs/${jobId}`, { method: "DELETE" });
}

export function apiApplyJob(jobId, applicationData = {}) {
  return apiRequest(`/jobs/${jobId}/apply`, {
    method: "POST",
    body: JSON.stringify(applicationData),
  });
}

// Projects
export function apiGetProjects(params = {}) {
  return apiRequest(`/projects${buildQuery(params)}`);
}

export function apiCreateProject(projectData) {
  return apiRequest("/projects", {
    method: "POST",
    body: JSON.stringify(projectData),
  });
}

export function apiJoinProject(projectId) {
  return apiRequest(`/projects/${projectId}/join`, { method: "POST" });
}

export function apiDeleteProject(projectId) {
  return apiRequest(`/projects/${projectId}`, { method: "DELETE" });
}

// Marketplace
export function apiGetMarket(params = {}) {
  return apiRequest(`/market${buildQuery(params)}`);
}

export function apiCreateMarketItem(itemData) {
  return apiRequest("/market", {
    method: "POST",
    body: JSON.stringify(itemData),
  });
}

export function apiMarkItemSold(itemId) {
  return apiRequest(`/market/${itemId}/sold`, { method: "PUT" });
}

export function apiDeleteMarketItem(itemId) {
  return apiRequest(`/market/${itemId}`, { method: "DELETE" });
}

// Lost & Found
export function apiGetLostFound(params = {}) {
  return apiRequest(`/lostfound${buildQuery(params)}`);
}

export function apiReportLostFound(reportData) {
  return apiRequest("/lostfound", {
    method: "POST",
    body: JSON.stringify(reportData),
  });
}

export function apiUpdateLostFoundStatus(id, status) {
  return apiRequest(`/lostfound/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export function apiDeleteLostFound(id) {
  return apiRequest(`/lostfound/${id}`, { method: "DELETE" });
}

// Shared Gallery
export function apiGetGallery(params = {}) {
  return apiRequest(`/gallery${buildQuery(params)}`);
}

export function apiCreateGalleryItem(data) {
  return apiRequest("/gallery", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function apiToggleGalleryLike(id) {
  return apiRequest(`/gallery/${id}/like`, { method: "PUT" });
}

export function apiDeleteGalleryItem(id) {
  return apiRequest(`/gallery/${id}`, { method: "DELETE" });
}

// Messages
export function apiGetThreads() {
  return apiRequest("/messages/threads");
}

export function apiStartThread(recipientId) {
  return apiRequest("/messages/threads", {
    method: "POST",
    body: JSON.stringify({ recipientId }),
  });
}

export function apiGetThreadMessages(threadId) {
  return apiRequest(`/messages/threads/${threadId}`);
}

export function apiSendMessage(threadId, payload) {
  return apiRequest(`/messages/threads/${threadId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Notifications
export function apiGetNotifications() {
  return apiRequest("/notifications");
}

export function apiMarkNotificationRead(id) {
  return apiRequest(`/notifications/${id}/read`, { method: "PUT" });
}

export function apiMarkAllNotificationsRead() {
  return apiRequest("/notifications/read-all", { method: "PUT" });
}

// Moderation
export function apiGetModerationReports() {
  return apiRequest("/moderation");
}

export function apiSubmitReport(data) {
  return apiRequest("/moderation", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function apiUpdateReportStatus(id, patch) {
  return apiRequest(`/moderation/${id}`, {
    method: "PUT",
    body: JSON.stringify(patch),
  });
}

// Dashboard Stats
export function apiGetDashboardStats() {
  return apiRequest("/dashboard/stats");
}
