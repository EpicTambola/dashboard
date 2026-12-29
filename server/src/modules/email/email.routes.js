import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { can } from '../../middleware/auth.js';
import { body, email } from '../../middleware/validate.js';
import { HttpError } from '../../utils/httpError.js';
import { TEMPLATES } from './templates.js';

export const emailRoutes = Router();
emailRoutes.use(can('email:send'));

const schema = z.object({
  template: z.enum(Object.keys(TEMPLATES)),
  recipients: z.array(z.object({ email, name: z.string().trim().max(100).default('there') }))
    .min(1, 'Add a recipient').max(500),
  data: z.object({
    subject: z.string().trim().max(200),
    message: z.string().trim().max(10000),
    password: z.string().max(72),
    certificateId: z.string().trim().max(100),
    link: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]),
  }).partial().default({}),
});

const REQUIRED = { onboarding: ['password'], certificate: ['certificateId'], custom: ['subject', 'message'], reminder: [] };

emailRoutes.post('/', body(schema), async (req, res) => {
  const { template, recipients, data } = req.body;
  if (!env.BREVO_API_KEY || !env.MAIL_FROM) throw new HttpError(503, 'Email is not set up: add BREVO_API_KEY and MAIL_FROM');
  if (REQUIRED[template].some((k) => !data[k])) throw new HttpError(400, 'Fill in all the fields');
  // Passwords and certificate IDs belong to one person.
  if (['onboarding', 'certificate'].includes(template) && recipients.length > 1) {
    throw new HttpError(400, 'Send this template to one person at a time');
  }

  // One version per person, so nobody sees anyone else's address.
  const versions = recipients.map((to) => {
    const { subject, html } = TEMPLATES[template](to, data);
    return { to: [to], subject, htmlContent: html };
  });
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { email: env.MAIL_FROM, name: env.MAIL_FROM_NAME },
      subject: versions[0].subject,
      htmlContent: versions[0].htmlContent,
      messageVersions: versions,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    console.error('Brevo error', response.status, await response.text());
    throw new HttpError(502, 'Brevo rejected the email. Check the API key and sender.');
  }
  res.json({ sent: recipients.length });
});
