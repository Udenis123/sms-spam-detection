import { API_BASE_URL } from "@/lib/api-base-url";

/**
 * The API was never reached: wrong port, service down, no network.
 *
 * Typed rather than a message, because `globalFetch` runs outside React and cannot know
 * which language to apologise in. The hook that catches this one picks the wording.
 */
export class ApiUnreachableError extends Error {
  readonly url: string;

  constructor(url: string) {
    super(`Cannot reach the API at ${url}.`);
    this.name = "ApiUnreachableError";
    this.url = url;
  }
}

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
    return { status: 0, data: undefined as T, error: (cause as Error).message };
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
  if (res.status === 0) throw new ApiUnreachableError(API_BASE_URL);

  const httpOk = res.status >= 200 && res.status < 300;
  if (!httpOk) {
    const detail = readDetail((res.data as { detail?: unknown } | undefined)?.detail);
    throw new Error(detail || res.error || `Request failed (${res.status})`);
  }
  return res.data;
}
