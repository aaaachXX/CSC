import { useQuery } from "@tanstack/react-query";
import { api, API_BASE } from "@/lib/api";
import type { ImgHTMLAttributes } from "react";

const PRIVATE_BUCKETS = ["site-images", "gallery", "certificates", "resources"];

export interface ParsedStorageRef { bucket: string; path: string }

/** Parse a stored value into bucket + path. Supports:
 *  - storage://bucket/path
 *  - https://.../api/storage/serve.php?p=bucket/path&...
 */
export function parseStorageRef(value?: string | null): ParsedStorageRef | null {
  if (!value) return null;
  const scheme = value.match(/^storage:\/\/([^/]+)\/(.+)$/);
  if (scheme) return { bucket: scheme[1], path: scheme[2] };
  const m = value.match(/\/api\/storage\/serve\.php\?p=([^&]+)/);
  if (m) {
    const decoded = decodeURIComponent(m[1]);
    const slash = decoded.indexOf("/");
    if (slash > 0) return { bucket: decoded.slice(0, slash), path: decoded.slice(slash + 1) };
  }
  return null;
}

export function toStorageRef(bucket: string, path: string): string {
  return `storage://${bucket}/${path}`;
}

export function useSignedUrl(value?: string | null, expiresIn = 3600) {
  const parsed = parseStorageRef(value);
  const isPrivate = !!parsed && PRIVATE_BUCKETS.includes(parsed.bucket);
  return useQuery({
    queryKey: ["signed-image", parsed?.bucket ?? null, parsed?.path ?? null, expiresIn],
    queryFn: async (): Promise<string | null> => {
      if (!parsed) return value ?? null;
      // Path on disk uses bucket/path layout already.
      const filePath = `${parsed.bucket}/${parsed.path}`;
      if (!isPrivate) {
        // Public bucket — still served via signed endpoint (short expiry is fine).
        try {
          const r = await api<{ url: string }>("/storage/sign", {
            method: "POST",
            json: { file_path: filePath, ttl: expiresIn },
          });
          return r.url.startsWith("http") ? r.url : `${API_BASE}${r.url}`;
        } catch { return null; }
      }
      const r = await api<{ url: string }>("/storage/sign", {
        method: "POST",
        json: { file_path: filePath, ttl: expiresIn },
      });
      return r.url.startsWith("http") ? r.url : `${API_BASE}${r.url}`;
    },
    enabled: !!value,
    staleTime: Math.max(0, (expiresIn - 60) * 1000),
    refetchOnWindowFocus: false,
  });
}

interface SignedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src?: string | null;
  fallback?: string | null;
}

export const SignedImage = ({ src, fallback, ...rest }: SignedImageProps) => {
  const { data, isLoading } = useSignedUrl(src);
  const resolved = data ?? fallback ?? null;
  if (!resolved) {
    if (isLoading) return <div {...(rest as any)} aria-busy="true" />;
    return null;
  }
  return <img {...rest} src={resolved} />;
};
