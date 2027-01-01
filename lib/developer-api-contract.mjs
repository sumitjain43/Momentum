export const DEVELOPER_API_VERSION = "v1";

export function developerSuccess(data = {}, meta = {}) {
  return { success: true, apiVersion: DEVELOPER_API_VERSION, data, meta };
}

export function developerError(message, code = "invalid_request", details = []) {
  return { success: false, apiVersion: DEVELOPER_API_VERSION, error: { code, message, details } };
}

export function normalizePage({ items = [], nextCursor = null, limit = 50 } = {}) {
  return { items: Array.isArray(items) ? items : [], nextCursor: nextCursor ? String(nextCursor) : null, limit: Math.max(1, Math.min(100, Number(limit) || 50)) };
}
