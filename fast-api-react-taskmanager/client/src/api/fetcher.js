const BASE_URL = "http://localhost:8000/api/v1";
const AUTHORIZATION = "Basic hS2sfS44wcl1sa2j";

const buildUrl = (path) => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_URL}${normalizedPath}`;
};

function formatErrorDetail(detail) {
  if (!detail) return "Validation error";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "string") return item;
        const field = Array.isArray(item?.loc) ? item.loc.join(".") : "";
        const msg = item?.msg || JSON.stringify(item);
        return field ? `${field}: ${msg}` : msg;
      })
      .join("; ");
  }
  return JSON.stringify(detail);
}

const parseResponse = async (response) => {
  if (!response.ok) {
    let errorMessage = `Ошибка запроса (${response.status})`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorMessage;
    } 
    catch {
      // тело ответа не JSON
    }

    throw new Error(formatErrorDetail(errorMessage), {
      cause: { status: response.status },
    });
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const fetcher = async (path) => {
  const response = await fetch(buildUrl(path), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: AUTHORIZATION,
    },
  });

  return parseResponse(response);
};

export const sendRequest = async (path, { arg } = {}) => {
  const { method = "POST", body } = arg || {};

  const response = await fetch(buildUrl(path), {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: AUTHORIZATION,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  return parseResponse(response);
};