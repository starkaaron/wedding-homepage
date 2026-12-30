import { getSql } from '../../lib/db.js';
import { createHandler, HttpError } from '../../lib/http.js';
import { parseId, parseName } from '../../lib/validation.js';

export default createHandler({ method: 'POST' }, async (req, res, body) => {
  const id = parseId(body.id);
  const name = parseName(body.name);
  const sql = getSql();

  const claimed = await sql`
    UPDATE wishlist_items
    SET is_gifted = true, gifted_by_name = ${name}, gifted_at = now()
    WHERE id = ${id} AND is_gifted = false
    RETURNING id
  `;
  if (claimed.length === 0) {
    throw new HttpError(409, 'Dieser Wunsch ist leider nicht mehr verfügbar.');
  }
  res.status(200).json({ success: true });
});
