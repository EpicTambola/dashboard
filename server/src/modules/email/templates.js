import { env } from '../../config/env.js';

const BRAND = 'EpicTambola';
const link = (path) => new URL(path, env.APP_ORIGIN).href;

const escape = (value = '') =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const paragraph = (html) => `<p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#333333">${html}</p>`;

const details = (rows) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;border-top:1px solid #e7e7e7">
${rows.map(([label, value]) => `<tr><td style="padding:6px 0;font-size:13px;color:#6b6b6b;width:80px;border-bottom:1px solid #e7e7e7">${label}</td>
<td style="padding:6px 0;font-size:13px;font-weight:bold;color:#0a0a0a;word-break:break-all;border-bottom:1px solid #e7e7e7">${escape(value)}</td></tr>`).join('')}
</table>`;

/** The shared shell. Compact and minimal; tables and inline styles suit email apps. */
function layout({ heading, content, button }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${escape(heading)}</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,Helvetica,sans-serif;color:#0a0a0a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5f5">
    <tr>
      <td align="center" style="padding:10px 8px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;background:#ffffff;border:1px solid #e5e5e5;border-radius:8px;overflow:hidden">
          <tr>
            <td style="padding:12px 14px;border-bottom:2px solid #0a0a0a;font-size:14px;font-weight:700;color:#0a0a0a">
              ${BRAND}
            </td>
          </tr>
          <tr>
            <td style="padding:14px">
              <h1 style="margin:0 0 8px;font-size:17px;line-height:1.3;font-weight:700;color:#0a0a0a">
                ${escape(heading)}
              </h1>
              <div style="font-size:13px;line-height:1.5;color:#262626;overflow-wrap:anywhere">
                ${content}
              </div>
              ${button ? `
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 4px">
                <tr>
                  <td align="left">
                    <a href="${escape(button.url)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:9px 14px;font-size:13px;font-weight:600;color:#ffffff;background:#0a0a0a;text-decoration:none;border-radius:6px">
                      ${escape(button.label)}
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:8px 0 0;font-size:11px;line-height:1.4;color:#737373;word-break:break-all">
                Link: <a href="${escape(button.url)}" target="_blank" rel="noopener noreferrer" style="color:#0a0a0a;text-decoration:underline">${escape(button.url)}</a>
              </p>
              ` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 14px;background:#fafafa;border-top:1px solid #e5e5e5;font-size:11px;line-height:1.4;color:#737373">
              <div>Automated email from ${BRAND}. Please do not reply.</div>
              <div style="margin-top:2px;color:#999999">&copy; ${new Date().getFullYear()} ${BRAND}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

const hello = (user) => paragraph(`Hi ${escape(user.fullName)},`);

// Add a new email type by adding one entry here (and its label on the client).
export const TEMPLATES = {
  onboarding: ({ user, password }) => ({
    subject: `Welcome to ${BRAND}`,
    html: layout({
      heading: 'Congratulations, you are on board',
      content: hello(user) + paragraph(`Your ${BRAND} account is ready.`)
        + details([['Email', user.email], ['Password', password]])
        + paragraph('Please change this password after your first login.'),
      button: { label: 'Log in', url: link('/') },
    }),
  }),
  reminder: ({ user }) => ({
    subject: `Reminder: submit today's ${BRAND} test`,
    html: layout({
      heading: "Today's test is waiting",
      content: hello(user) + paragraph("Please play today's round and upload your screenshots before the day ends."),
      button: { label: 'Open my tests', url: link('/my-tests') },
    }),
  }),
  certificate: ({ user, certificate }) => ({
    subject: `You earned a ${BRAND} certificate`,
    html: layout({
      heading: 'Congratulations on your certificate',
      content: hello(user) + paragraph(`Your certificate <b>${escape(certificate.title)}</b> is ready on your profile.`),
      button: { label: 'View certificate', url: link('/profile') },
    }),
  }),
  approval: ({ user, day, remaining, testTitle }) => ({
    subject: `Day ${day} approved`,
    html: layout({
      heading: `Your day ${day} test is approved`,
      content: hello(user) + paragraph(`The admin approved day ${day} of <b>${escape(testTitle)}</b>. ${
        remaining ? `Only ${remaining} ${remaining === 1 ? 'day is' : 'days are'} pending.` : 'All days are complete. Thank you!'}`),
      button: { label: 'Go to dashboard', url: link('/') },
    }),
  }),
  custom: ({ user, subject, message }) => ({
    subject,
    html: layout({
      heading: subject,
      content: hello(user) + message.split(/\n{2,}/).map((p) => paragraph(escape(p).replace(/\n/g, '<br>'))).join(''),
    }),
  }),
};

export const buildMessage = (template, data) => ({
  to: { email: data.user.email, name: data.user.fullName },
  ...TEMPLATES[template](data),
});
