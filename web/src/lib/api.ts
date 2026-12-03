import { API_BASE_URL } from "@/lib/api-base-url";

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
  error: string;
}

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  signal?: AbortSignal;
}

/** The single HTTP entry point. Returns an envelope and never throws on an HTTP error. */
export async function globalFetch<T = unknown>(
  path: string,
  { method = "GET", body, signal }: RequestOptions = {},
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await response.json().catch(() => undefined)) as T;
    return { status: response.status, data, error: "" };
  } catch (cause) {
    const offline = cause instanceof TypeError;
    return {
      status: 0,
      data: undefined as T,
      error: offline
        ? `Cannot reach the API at ${API_BASE_URL}. Is it running? Start it with: uvicorn api.main:app`
        : (cause as Error).message,
    };
  }
}

/** FastAPI reports problems in `detail`: a string, or a list of validation errors. */
function readDetail(detail: unknown): string | undefined {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (item as { msg?: string }).msg)
      .filter(Boolean);
    if (messages.length) return messages.join("; ");
  }
  return undefined;
}

/** Unwraps the envelope so React Query mutations reject properly. */
export function assertApiOk<T>(res: ApiResponse<T>): T {
  const httpOk = res.status >= 200 && res.status < 300;
  if (!httpOk) {
    const detail = readDetail((res.data as { detail?: unknown } | undefined)?.detail);
    throw new Error(detail || res.error || `Request failed (${res.status})`);
  }
  return res.data;
}
