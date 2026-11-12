import { z } from 'zod';
import { errorResponse, HttpError, json, parseBody } from '../../../../../../../lib/server/http';
import { verifyUploadedObject } from '../../../../../../../lib/server/providers/s3';
import { uploadAccess } from '../../../../../../../lib/server/upload-access';

export const runtime = 'nodejs';
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { store } = await uploadAccess(request, id);
    const { key } = await parseBody(request, z.object({ key: z.string().max(200) }).strict());
    const upload = await store.findUpload(key, id);
    if (!upload || !await verifyUploadedObject(key, upload.size)) throw new HttpError(422, 'invalid_request', 'The attachment has not finished uploading. Please try again.');
    await store.completeUpload(key, id);
    return json({ data: { complete: true } });
  } catch (error) { return errorResponse(error); }
}
