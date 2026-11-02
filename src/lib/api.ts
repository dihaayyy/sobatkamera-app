// Helper fetch ke backend
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export class ApiError extends Error {
  status: number;
  details?: unknown; // field `error` dari backend

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

type QueryValue = string | number | undefined | null;

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, QueryValue>;
  // Kalau tidak diisi, di browser token diambil otomatis dari cookie auth_token
  token?: string | null;
  cache?: RequestCache;
  next?: { revalidate?: number | false; tags?: string[] };
};

function readTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )auth_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

// Backend mengirim error Zod dalam format { field: { _errors: [...] } }
function firstValidationMessage(errors: unknown): string | null {
  if (!errors || typeof errors !== "object") return null;
  for (const value of Object.values(errors as Record<string, unknown>)) {
    if (Array.isArray(value) && typeof value[0] === "string") return value[0];
    const nested = firstValidationMessage(value);
    if (nested) return nested;
  }
  return null;
}

export async function apiFetch<T>(
  path: string,
  { method = "GET", body, query, token, cache, next }: ApiOptions = {}
): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError("NEXT_PUBLIC_API_BASE_URL belum diatur di .env.local", 0);
  }

  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  });
  const queryString = params.toString();
  const url = `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ""}`;

  const authToken = token === undefined ? readTokenFromCookie() : token;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const headers: Record<string, string> = {};
  if (body !== undefined && !isFormData) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
      cache,
      next,
    });
  } catch {
    throw new ApiError("Tidak dapat terhubung ke server", 0);
  }

  const json = await response.json().catch(() => null);

  if (!response.ok || !json?.status) {
    const message =
      firstValidationMessage(json?.errors) ??
      json?.message ??
      "Terjadi kesalahan pada server";
    throw new ApiError(message, response.status, json?.error ?? undefined);
  }

  return json.data as T;
}
