// api/sn-callback.js
export default async function handler(req, res) {
  try {
    const code = req.query.code;
    if (!code) return res.status(400).send('Missing ?code');

    const r = await fetch('https://api.signnow.com/oauth2/token', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code,
        client_id: process.env.SIGNNOW_CLIENT_ID,
        client_secret: process.env.SIGNNOW_CLIENT_SECRET,
        redirect_uri: 'https://YOUR-PROJECT.vercel.app/api/sn-callback'
      })
    });
    const data = await r.json();

    console.log('REFRESH_TOKEN:', data.refresh_token);
    return res
      .status(200)
      .send('Connected. Open Vercel → Logs, copy REFRESH_TOKEN, add to env vars, then redeploy.');
  } catch (e) {
    return res.status(500).send(String(e));
  }
}
