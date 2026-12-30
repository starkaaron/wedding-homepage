import { getSql } from '../../lib/db.js';
import { createHandler, HttpError } from '../../lib/http.js';
import { parseId, parseName } from '../../lib/validation.js';

const NOT_RESERVED = 'Dieser Wunsch ist nicht mehr reserviert.';

const toComparable = (name) => parseName(name).toLowerCase().normalize('NFC');

export default createHandler({ method: 'POST' }, async (req, res, body) => {
  const id = parseId(body.id);
  const name = toComparable(body.name);
  const sql = getSql();

  const [item] = await sql`
    SELECT gifted_by_name FROM wishlist_items WHERE id = ${id} AND is_gifted = true
  `;
  if (!item) throw new HttpError(409, NOT_RESERVED);
  if (toComparable(item.gifted_by_name) !== name) {
    throw new HttpError(403, 'Der Name passt nicht zur Reservierung. Bitte gib ihn so ein wie beim Reservieren.');
  }

  // Matching the stored name again keeps a reservation made by someone else in the meantime.
  const released = await sql`
    UPDATE wishlist_items
    SET is_gifted = false, gifted_by_name = NULL, gifted_at = NULL
    WHERE id = ${id} AND is_gifted = true AND gifted_by_name = ${item.gifted_by_name}
    RETURNING id
  `;
  if (released.length === 0) throw new HttpError(409, NOT_RESERVED);
  res.status(200).json({ success: true });
});
