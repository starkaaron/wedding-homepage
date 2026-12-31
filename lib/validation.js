import { HttpError } from './http.js';

const MAX_NAME_LENGTH = 100;
const MAX_POSTGRES_INTEGER = 2147483647;
// Everything except tab, line feed and carriage return. Postgres rejects NUL in text columns.
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export function parseText(value, { label, maxLength }) {
  if (typeof value !== 'string' || !value.isWellFormed() || CONTROL_CHARACTERS.test(value)) {
    throw new HttpError(400, `${label}: ungültige Eingabe.`);
  }
  const text = value.normalize('NFC').trim();
  if (text.length > maxLength) {
    throw new HttpError(400, `${label}: höchstens ${maxLength} Zeichen.`);
  }
  return text;
}

export function parseName(value, emptyMessage = 'Bitte gib deinen Namen ein.') {
  const name = parseText(value, { label: 'Name', maxLength: MAX_NAME_LENGTH }).replace(/\s+/g, ' ');
  if (!name) throw new HttpError(400, emptyMessage);
  return name;
}

export function parseId(value) {
  if (!Number.isInteger(value) || value < 1 || value > MAX_POSTGRES_INTEGER) {
    throw new HttpError(400, 'Ungültiger Wunsch.');
  }
  return value;
}
