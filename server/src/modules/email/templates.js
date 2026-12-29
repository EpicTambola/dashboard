import { env } from '../../config/env.js';

const esc = (v = '') => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const button = (url, text) =>
  `<p style="margin:28px 0"><a href="${esc(url)}" style="background:#000;color:#fff;padding:13px 26px;border-radius:99px;text-decoration:none;font-weight:700">${text}</a></p>`;

const layout = (content) => `<!doctype html><html><body style="margin:0;background:#f4f4f4;font-family:Arial,sans-serif;color:#000">
<div style="max-width:560px;margin:0 auto;background:#fff">
<div style="background:#000;color:#fff;padding:22px 32px;font-size:20px;font-weight:800">EpicTambola</div>
<div style="padding:32px;font-size:15px;line-height:1.6">${content}</div>
<div style="border-top:1px solid #e5e5e5;padding:20px 32px;font-size:12px;color:#666">EpicTambola<br>
<a href="${esc(env.APP_ORIGIN)}" style="color:#666">${esc(env.APP_ORIGIN)}</a></div></div></body></html>`;

/** Each template returns { subject, html } for one recipient. */
export const TEMPLATES = {
  onboarding: (to, d) => ({
    subject: 'Welcome to EpicTambola',
    html: layout(`<h1>Congratulations, you’re in</h1><p>Hi ${esc(to.name)}, your account is ready.</p>
<p>Email: <b>${esc(to.email)}</b><br>Password: <b>${esc(d.password)}</b></p>
<p>Change your password from Profile after you log in.</p>${button(env.APP_ORIGIN, 'Log in')}`),
  }),
  reminder: (to) => ({
    subject: 'Reminder: submit today’s test',
    html: layout(`<h1>Today’s test is waiting</h1><p>Hi ${esc(to.name)}, upload today’s screenshots and feedback.</p>${button(`${env.APP_ORIGIN}/my-tests`, 'Submit today')}`),
  }),
  certificate: (to, d) => ({
    subject: 'You’ve earned a certificate',
    html: layout(`<h1>Congratulations</h1><p>Hi ${esc(to.name)}, you’ve earned an EpicTambola certificate.</p>
<p>Certificate ID: <b>${esc(d.certificateId)}</b></p>${button(d.link || `${env.APP_ORIGIN}/profile`, 'View certificate')}`),
  }),
  custom: (to, d) => ({
    subject: d.subject,
    html: layout(`<p>Hi ${esc(to.name)},</p><p style="white-space:pre-wrap">${esc(d.message)}</p>`),
  }),
};
