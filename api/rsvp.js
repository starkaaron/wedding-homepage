import { getSql } from '../lib/db.js';
import { createHandler, HttpError } from '../lib/http.js';
import { parseName, parseText } from '../lib/validation.js';

const TIME_SLOTS = ['Sektempfang', 'Abends'];
const TASTES = ['Salzig', 'Süß'];
const MAX_GUESTS = 20;
const MAX_MESSAGE_LENGTH = 1000;

function parseNames(names, guestCount) {
  if (!Array.isArray(names) || names.length < 1 || names.length > MAX_GUESTS) {
    throw new HttpError(400, `Bitte gib 1 bis ${MAX_GUESTS} Personen an.`);
  }
  if (guestCount !== names.length) {
    throw new HttpError(400, 'Die Personenanzahl passt nicht zu den Namen.');
  }
  return names.map((name) => parseName(name, 'Bitte gib für jede Person einen Namen ein.'));
}

function parseContribution({ brings_something: bringsSomething, time_slot: timeSlot, taste }) {
  if (typeof bringsSomething !== 'boolean') {
    throw new HttpError(400, 'Bitte gib an, ob du etwas mitbringst.');
  }
  if (!bringsSomething) {
    if (timeSlot != null || taste != null) throw new HttpError(400, 'Ungültige Auswahl beim Mitbringen.');
    return { bringsSomething, timeSlot: null, taste: null };
  }
  if (!TIME_SLOTS.includes(timeSlot) || !TASTES.includes(taste)) {
    throw new HttpError(400, 'Bitte wähle aus, wofür und was du mitbringst.');
  }
  return { bringsSomething, timeSlot, taste };
}

export default createHandler({ method: 'POST' }, async (req, res, body) => {
  const names = parseNames(body.names, body.guest_count);
  const { bringsSomething, timeSlot, taste } = parseContribution(body);
  const message = parseText(body.message ?? '', { label: 'Nachricht', maxLength: MAX_MESSAGE_LENGTH });
  if (body.consent !== true) {
    throw new HttpError(400, 'Bitte stimme der Verarbeitung deiner Angaben zu.');
  }

  const sql = getSql();
  await sql`
    INSERT INTO rsvp_responses (names, guest_count, brings_something, time_slot, taste, message, consent_at)
    VALUES (${names}, ${names.length}, ${bringsSomething}, ${timeSlot}, ${taste}, ${message || null}, now())
  `;
  res.status(201).json({ success: true });
});
