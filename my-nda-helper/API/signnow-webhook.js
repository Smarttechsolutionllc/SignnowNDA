// api/signnow-webhook.js
export default async function handler(req, res) {
  if (req.method === 'GET') return res.status(200).send('OK');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    // simple security check
    const urlSecret = req.query.secret;
    if (process.env.WEBHOOK_SECRET && urlSecret !== process.env.WEBHOOK_SECRET) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const body = typeof req.body === 'object' ? req.body : JSON.parse(req.body || '{}');
    const eventType = body?.event || body?.type || 'unknown';
    const docId = body?.data?.document_id || body?.document_id || body?.data?.id;

    console.log('SignNow webhook:', { eventType, docId });

    // If the event is when a document is done signing, you can act here
    if (eventType === 'document.completed') {
      // TODO: Email yourself, mark record complete, etc.
    }

    return res.status(200).json({ received: true });
  } catch (e) {
    console.error('Webhook error:', e);
    return res.status(200).json({ received: true });
  }
}
