// Low-level fetch wrapper for the PHP API. Same-origin by default;
// override with VITE_API_BASE=https://your-domain.com for dev.
export const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, "") || "";

export class ApiError extends Error {
  status: number;
  body: any;
  constructor(status: number, message: string, body?: any) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export async function api<T = any>(
  path: string,
  init: RequestInit & { json?: any; query?: Record<string, any> } = {}
): Promise<T> {
  const { json, query, headers, ...rest } = init as any;
  let url = `${API_BASE}/api${path}`;
  if (query) {
    const qs = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null) qs.set(k, String(v));
    });
    const s = qs.toString();
    if (s) url += (url.includes("?") ? "&" : "?") + s;
  }
  const opts: RequestInit = {
    credentials: "include",
    ...rest,
    headers: {
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers || {}),
    },
    body: json !== undefined ? JSON.stringify(json) : (rest.body as any),
  };
  const res = await fetch(url, opts);
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) {
    const msg = (data && data.error) || res.statusText || `HTTP ${res.status}`;
    throw new ApiError(res.status, msg, data);
  }
  return data as T;
}

export function signedFileUrl(filePath: string, expiresIn = 600): string {
  // Helper for forming a non-private path; for private files prefer POST /storage/sign
  return `${API_BASE}/api/storage/serve.php?p=${encodeURIComponent(filePath)}&e=0&s=`;
}
