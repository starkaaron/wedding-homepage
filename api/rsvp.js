import { getSql } from '../lib/db.js';
import { createHandler, HttpError } from '../lib/http.js';
import { parseName, parseText } from '../lib/validation.js';

const CONTRIBUTIONS = ['sektempfang', 'nachtisch_abends', 'nachtisch_feier'];
const MAX_MESSAGE_LENGTH = 1000;

function parseContribution(bringsSomething, contribution) {
  if (typeof bringsSomething !== 'boolean') {
    throw new HttpError(400, 'Bitte gib an, ob du etwas mitbringst.');
  }
  if (!bringsSomething) {
    if (contribution != null) throw new HttpError(400, 'Ungültige Auswahl beim Mitbringen.');
    return null;
  }
  if (!CONTRIBUTIONS.includes(contribution)) {
    throw new HttpError(400, 'Bitte wähle aus, wofür du etwas mitbringst.');
  }
  return contribution;
}

export default createHandler({ method: 'POST' }, async (req, res, body) => {
  const name = parseName(body.name);
  const contribution = parseContribution(body.brings_something, body.contribution);
  const message = parseText(body.message ?? '', { label: 'Nachricht', maxLength: MAX_MESSAGE_LENGTH });
  if (body.consent !== true) {
    throw new HttpError(400, 'Bitte stimme der Verarbeitung deiner Angaben zu.');
  }

  const sql = getSql();
  await sql`
    INSERT INTO rsvp_responses (name, brings_something, contribution, message, consent_at)
    VALUES (${name}, ${body.brings_something}, ${contribution}, ${message || null}, now())
  `;
  res.status(201).json({ success: true });
});
