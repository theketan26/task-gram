const isClient = typeof document !== "undefined";

export function setCookie(name: string, value: string, maxAgeSec: number) {
  if (!isClient) return;
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSec}; SameSite=Strict${secure}`;
}

export function getCookie(name: string): string | null {
  if (!isClient) return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

export function deleteCookie(name: string) {
  if (!isClient) return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Strict`;
}

// Decode a JWT payload without verification (client-side only)
export function decodeJwtPayload(
  token: string
): { sub: string; email: string; username: string } | null {
  try {
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(b64)) as { sub: string; email: string; username: string };
  } catch {
    return null;
  }
}
