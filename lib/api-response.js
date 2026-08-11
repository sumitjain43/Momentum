export function apiSuccess(data = {}, message = "OK", status = 200, init = {}) {
  return Response.json({ success: true, message, data }, { ...init, status });
}

export function apiFailure(message = "Something went wrong.", errors = [], status = 500, init = {}) {
  return Response.json({ success: false, message, errors }, { ...init, status });
}
