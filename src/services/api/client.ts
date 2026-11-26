const rawBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string, readonly accessStatus?: string, readonly existingRecordId?: string) {
    super(message);
    this.name = "ApiError";
  }
}

function apiUrl(path: string) {
  if (!rawBaseUrl) {
    throw new ApiError("The app is not configured with EXPO_PUBLIC_API_URL.", 0);
  }
  return `${rawBaseUrl.replace(/\/$/, "")}${path}`;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = apiUrl(path);
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: { Accept: "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError("Unable to reach SynkUp. Check your connection and try again.", 0);
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof body?.message === "string"
      ? body.message
      : typeof body?.detail === "string"
        ? body.detail
        : "Your request could not be completed. Please try again.";
    throw new ApiError(message, response.status, typeof body?.code === "string" ? body.code : typeof body?.status === "string" ? body.status : undefined, typeof body?.access_status === "string" ? body.access_status : undefined, typeof body?.existingRecordId === "string" ? body.existingRecordId : undefined);
  }
  return body as T;
}

export function jsonPost<T>(path: string, body?: unknown, token?: string) {
  return apiRequest<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
