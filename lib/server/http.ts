import type { z } from 'zod';
import type { ApiErrorCode, ApiFailure } from '../registration/contract';

export class HttpError extends Error {
  constructor(public status: number, public code: ApiErrorCode, message: string, public fields?: Record<string, string>) { super(message); }
}
export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}
export function errorResponse(error: unknown) {
  if (error instanceof HttpError) {
    const body: ApiFailure = { error: { code: error.code, message: error.message, ...(error.fields && { fields: error.fields }) } };
    const response = json(body, error.status);
    if (error.status === 429) response.headers.set('Retry-After', '60');
    return response;
  }
  // Never serialize SQL, provider bodies, credentials or submitted personal information.
  return json({ error: { code: 'unavailable', message: 'We could not complete this request. Please try again shortly.' } }, 503);
}
export function enforceOrigin(request: Request, origin: string) {
  if (request.headers.get('origin') !== new URL(origin).origin) throw new HttpError(403, 'unauthorized', 'Please submit from the TechWeek website.');
}
export async function parseBody<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new HttpError(415, 'invalid_request', 'Send a JSON request.');
  if (Number(request.headers.get('content-length')) > 16_384) throw new HttpError(413, 'invalid_request', 'The request is too large.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'invalid_request', 'The request is empty.');
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16_384) { await reader.cancel(); throw new HttpError(413, 'invalid_request', 'The request is too large.'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  let body: unknown;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'invalid_request', 'The request could not be read.'); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) if (issue.path[0]) fields[String(issue.path[0])] ??= issue.message;
    throw new HttpError(422, 'invalid_request', 'Please check the highlighted fields.', fields);
  }
  return parsed.data;
}
