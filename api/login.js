import { createSessionCookie, isCorrectPassword } from '../lib/auth.js';
import { createHandler, HttpError } from '../lib/http.js';

export default createHandler({ method: 'POST', requiresSession: false }, (req, res, { password }) => {
  if (typeof password !== 'string') throw new HttpError(400, 'Bitte gib das Passwort ein.');
  if (!isCorrectPassword(password)) throw new HttpError(401, 'Falsches Passwort.');

  res.setHeader('Set-Cookie', createSessionCookie());
  res.status(200).json({ success: true });
});
