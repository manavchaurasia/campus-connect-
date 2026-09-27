const API_BASE = "http://localhost:5000/api";

function getHeaders() {
  const token = localStorage.getItem("campusconnect:token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiRequest(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...getHeaders(),
        ...options.headers,
      },
    });
    const json = await res.json();
    return json;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    return { success: false, message: error.message };
  }
}

// Auth
export async function apiLogin(email, password) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  if (res.success && res.token) {
    localStorage.setItem("campusconnect:token", res.token);
  }
  return res;
}

export async function apiRegister(userData) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
  return res;
}

// Posts
export async function apiGetPosts() {
  return await apiRequest("/posts");
}

export async function apiCreatePost(postData) {
  return await apiRequest("/posts", {
    method: "POST",
    body: JSON.stringify(postData),
  });
}

export async function apiToggleLike(postId) {
  return await apiRequest(`/posts/${postId}/like`, { method: "PUT" });
}

export async function apiAddComment(postId, text) {
  return await apiRequest(`/posts/${postId}/comments`, {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

// Events
export async function apiGetEvents() {
  return await apiRequest("/events");
}

export async function apiCreateEvent(eventData) {
  return await apiRequest("/events", {
    method: "POST",
    body: JSON.stringify(eventData),
  });
}

export async function apiRegisterEvent(eventId, teamData = {}) {
  return await apiRequest(`/events/${eventId}/register`, {
    method: "POST",
    body: JSON.stringify(teamData),
  });
}

// Jobs
export async function apiGetJobs() {
  return await apiRequest("/jobs");
}

export async function apiCreateJob(jobData) {
  return await apiRequest("/jobs", {
    method: "POST",
    body: JSON.stringify(jobData),
  });
}

export async function apiApplyJob(jobId, applicationData = {}) {
  return await apiRequest(`/jobs/${jobId}/apply`, {
    method: "POST",
    body: JSON.stringify(applicationData),
  });
}

// Projects
export async function apiGetProjects() {
  return await apiRequest("/projects");
}

export async function apiCreateProject(projectData) {
  return await apiRequest("/projects", {
    method: "POST",
    body: JSON.stringify(projectData),
  });
}

export async function apiJoinProject(projectId) {
  return await apiRequest(`/projects/${projectId}/join`, { method: "POST" });
}

// Marketplace
export async function apiGetMarket() {
  return await apiRequest("/market");
}

export async function apiCreateMarketItem(itemData) {
  return await apiRequest("/market", {
    method: "POST",
    body: JSON.stringify(itemData),
  });
}

export async function apiMarkItemSold(itemId) {
  return await apiRequest(`/market/${itemId}/sold`, { method: "PUT" });
}

// Lost & Found
export async function apiGetLostFound() {
  return await apiRequest("/lostfound");
}

export async function apiReportLostFound(reportData) {
  return await apiRequest("/lostfound", {
    method: "POST",
    body: JSON.stringify(reportData),
  });
}

export async function apiUpdateLostFoundStatus(id, status) {
  return await apiRequest(`/lostfound/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

// Notifications
export async function apiGetNotifications() {
  return await apiRequest("/notifications");
}

export async function apiMarkNotificationRead(id) {
  return await apiRequest(`/notifications/${id}/read`, { method: "PUT" });
}
