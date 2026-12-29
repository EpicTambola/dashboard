import { env } from '../../config/env.js';
import { HttpError } from '../../utils/httpError.js';

const URL = 'https://api.brevo.com/v3/smtp/email';
export const BATCH_SIZE = 1000; // Brevo's limit of message versions per request

export const defaultSender = () => ({ email: env.EMAIL_FROM, name: env.EMAIL_FROM_NAME });

export function assertEmailReady(sender = defaultSender()) {
  if (!env.BREVO_API_KEY) throw new HttpError(503, 'Email is not set up on the server (BREVO_API_KEY)');
  if (!sender.email) throw new HttpError(400, 'Enter a "from" email address');
}

/** Senders verified in the Brevo account, offered as suggestions. */
export async function listSenders() {
  if (!env.BREVO_API_KEY) return [];
  const res = await fetch('https://api.brevo.com/v3/senders', {
    headers: { 'api-key': env.BREVO_API_KEY }, signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return [];
  const { senders = [] } = await res.json();
  return senders.filter((s) => s.active).map(({ email, name }) => ({ email, name }));
}

/** Sends one batch. Each message is { to: { email, name }, subject, html }. */
export async function sendBatch(messages, sender = defaultSender()) {
  assertEmailReady(sender);
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      sender,
      // Brevo needs these defaults; every version below overrides them.
      subject: messages[0].subject,
      htmlContent: '<p>EpicTambola</p>',
      messageVersions: messages.map((m) => ({ to: [m.to], subject: m.subject, htmlContent: m.html })),
    }),
  });

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    console.error('Brevo error', res.status, detail);
    // 400 is used so the admin sees Brevo's reason, e.g. an unverified sender.
    throw new HttpError(400, `Email not sent: ${detail.message ?? `service returned ${res.status}`}`);
  }
}
