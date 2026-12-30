import { getSql } from '../../lib/db.js';
import { createHandler } from '../../lib/http.js';

export default createHandler({ method: 'GET' }, async (req, res) => {
  const sql = getSql();
  // gifted_by_name must never be part of this response.
  const items = await sql`
    SELECT id, title, description, url, is_gifted
    FROM wishlist_items
    ORDER BY sort_order, id
  `;
  res.status(200).json({ items });
});
