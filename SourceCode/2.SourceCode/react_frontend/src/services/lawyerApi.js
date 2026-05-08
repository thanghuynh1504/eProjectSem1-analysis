const API_BASE = "http://127.0.0.1:8000/api";

function getToken() {
  return JSON.parse(localStorage.getItem("user")).token || "";
}

async function request(url, options = {}) {
  const headers = {
    Accept: "application/json",
    ...(options.isForm ? {} : { "Content-Type": "application/json" }),
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${url}`, {
    method: options.method || "GET",
    headers,
    body: options.body,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.err || "Request failed");
  }

  if (data.user_err || data.password_err || data.register_err) {
    throw new Error(data.user_err || data.password_err || data.register_err);
  }

  return data;
}

export async function lawyerLogin(payload) {
  const data = await request("/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!data.token) {
    throw new Error("Login failed");
  }

  if (data.name?.role_id !== 3) {
    throw new Error("Tài khoản này không phải lawyer.");
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("lawyer_user", JSON.stringify(data.name));

  return data;
}

export function lawyerLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("lawyer_user");
}

export function getCurrentLawyer() {
  const raw = localStorage.getItem("lawyer_user");
  return raw ? JSON.parse(raw) : null;
}

export async function getLawyerDashboard() {
  return request("/lawyer/dashboard");
}

export async function getLawyerProfile() {
  return request("/lawyer/profile");
}

export async function updateLawyerProfile(formValues) {
  const formData = new FormData();
  formData.append("address", formValues.address || "");
  formData.append("yearExp", formValues.yearExp || "");
  formData.append("cardNumber", formValues.cardNumber || "");
  formData.append("city", formValues.city || "");
  formData.append("licenseNumber", formValues.licenseNumber || "");

  if (formValues.documentImage) {
    formData.append("documentImage", formValues.documentImage);
  }

  return request("/lawyer/profile", {
    method: "POST",
    body: formData,
    isForm: true,
  });
}

export async function getLawyerSpecializations() {
  return request("/lawyer/specializations");
}

export async function saveLawyerSpecializations(ids) {
  return request("/lawyer/specializations", {
    method: "POST",
    body: JSON.stringify({ specialization_ids: ids }),
  });
}

export async function getLawyerSlots() {
  return request("/lawyer/slots");
}

export async function createLawyerSlot(payload) {
  return request("/lawyer/slots", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateLawyerSlot(id, payload) {
  return request(`/lawyer/slots/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteLawyerSlot(id) {
  return request(`/lawyer/slots/${id}`, {
    method: "DELETE",
  });
}