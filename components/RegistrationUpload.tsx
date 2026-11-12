'use client';

import { useState } from 'react';
import { z } from 'zod';
import type { RegistrationReceipt } from '../lib/registration/contract';
import { uploadSchema } from '../lib/registration/contract';

export default function RegistrationUpload({ receipt }: { receipt: RegistrationReceipt }) {
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [complete, setComplete] = useState(false);
  async function upload(file: File | undefined) {
    if (!file || pending) return;
    const parsed = uploadSchema.safeParse({ contentType: file.type, size: file.size });
    if (!parsed.success) { setMessage('Choose a PDF between 1 byte and 5 MB.'); return; }
    setPending(true); setMessage('Uploading your optional attachment…');
    const endpoint = `/api/v1/registrations/${receipt.id}/uploads`;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${receipt.uploadToken}` };
    try {
      const signing = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(15_000) });
      if (!signing.ok) throw new Error();
      const signed = z.object({ data: z.object({ url: z.url(), key: z.string(), fields: z.record(z.string(), z.string()) }) }).parse(await signing.json()).data;
      const data = new FormData();
      for (const [key, value] of Object.entries(signed.fields)) data.append(key, value);
      data.append('file', file);
      const response = await fetch(signed.url, { method: 'POST', body: data, signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error();
      const confirmation = await fetch(`${endpoint}/complete`, { method: 'POST', headers, body: JSON.stringify({ key: signed.key }), signal: AbortSignal.timeout(15_000) });
      if (!confirmation.ok) throw new Error();
      setComplete(true); setMessage('Your optional attachment is uploaded.');
    } catch { setMessage('The attachment could not be confirmed. Your registration is still recorded. Try again before this upload session expires.'); }
    finally { setPending(false); }
  }
  return <section className="optional-upload" aria-labelledby="attachment-heading"><h3 id="attachment-heading">Optional event attachment</h3><p>PDF only, up to 5 MB. The upload session expires 20 minutes after registration. Do not attach identity documents or payment details.</p><label htmlFor="registration-pdf">Choose a PDF</label><input id="registration-pdf" type="file" accept="application/pdf,.pdf" disabled={pending || complete} onChange={event => { void upload(event.target.files?.[0]); event.target.value = ''; }} /><p role="status">{message}</p></section>;
}
