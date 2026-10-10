export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password } = req.body;
  const correctPassword = process.env.SITE_PASSWORD; // Wird in Vercel hinterlegt

  if (!correctPassword) {
    return res.status(500).json({ error: 'Server-Konfigurationsfehler (Passwort nicht gesetzt).' });
  }

  if (password === correctPassword) {
    // Erfolgreich: Wir geben ein einfaches Token/Flag zurück
    return res.status(200).json({ success: true, token: 'authenticated' });
  } else {
    return res.status(401).json({ error: 'Falsches Passwort.' });
  }
}