import { sendBatch } from './brevo.js';
import { buildMessage } from './templates.js';

/** For emails that accompany another action: a failure is reported, not thrown. */
export async function notify(template, data) {
  try {
    await sendBatch([buildMessage(template, data)]);
    return true;
  } catch (err) {
    console.error(`Could not send ${template} email: ${err.message}`);
    return false;
  }
}
