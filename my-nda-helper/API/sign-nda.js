// api/sign-nda.js
export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ error: 'Use POST' });
    }

    // basic CORS so your GoDaddy page can call this
    const origin = req.headers.origin || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');

    // read form values (ok if blank while testing)
    const { email = 'visitor@example.com', name = 'NDA Signer' } =
      (req.body && typeof req.body === 'object') ? req.body : JSON.parse(req.body || '{}');

    const {
      SIGNNOW_CLIENT_ID,
      SIGNNOW_CLIENT_SECRET,
      SIGNNOW_REFRESH_TOKEN,
      SIGNNOW_TEMPLATE_ID
    } = process.env;

    // 1) get access token using REFRESH TOKEN (no password)
    const tokRes = await fetch('https://api.signnow.com/oauth2/token', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'refresh_token',
        refresh_token: SIGNNOW_REFRESH_TOKEN,
        client_id: SIGNNOW_CLIENT_ID,
        client_secret: SIGNNOW_CLIENT_SECRET
      })
    });
    if (!tokRes.ok) return res.status(500).json({ error: 'Token failed', detail: await tokRes.text() });
    const { access_token } = await tokRes.json();

    // 2) copy your NDA template
    const copyRes = await fetch(`https://api.signnow.com/v2/templates/${SIGNNOW_TEMPLATE_ID}/copy`, {
      method: 'POST',
      headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ name: `NDA - ${name}` })
    });
    if (!copyRes.ok) return res.status(500).json({ error: 'Copy failed', detail: await copyRes.text() });
    const { id: docId } = await copyRes.json();

    // 3) create embedded signing link
    const linkRes = await fetch(`https://api.signnow.com/v2/documents/${docId}/embedded-invites/link`, {
      method: 'POST',
      headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!linkRes.ok) return res.status(500).json({ error: 'Link failed', detail: await linkRes.text() });
    const { url } = await linkRes.json();

    return res.status(200).json({ url });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
}
