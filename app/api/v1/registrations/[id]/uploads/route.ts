import { randomUUID } from 'node:crypto';
import { uploadSchema } from '../../../../../../lib/registration/contract';
import { errorResponse, json, parseBody } from '../../../../../../lib/server/http';
import { signUpload } from '../../../../../../lib/server/providers/s3';
import { uploadAccess } from '../../../../../../lib/server/upload-access';

export const runtime = 'nodejs';
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const { store } = await uploadAccess(request, id);
    const input = await parseBody(request, uploadSchema);
    const key = `registrations/${id}/${randomUUID()}.pdf`;
    const signed = await signUpload(key, input.size);
    await store.addUpload(key, id, input.size);
    return json({ data: { key, url: signed.url, fields: signed.fields, expiresIn: 120 } });
  } catch (error) { return errorResponse(error); }
}
