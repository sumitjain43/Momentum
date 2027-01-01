import { URL } from "node:url";
export function allowedSource(url, allowlist = []) { if (!allowlist.length) return true; return allowlist.some((domain) => { try { return new URL(url).hostname === new URL(domain.startsWith("http") ? domain : `https://${domain}`).hostname; } catch { return false; } }); }
