const { clearSession, send } = require('../_owner');
const { rateLimit, requireAllowedOrigin } = require('../_security');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'owner-logout', 30, 60 * 1000) || !requireAllowedOrigin(req, res)) return;
  clearSession(res);
  return send(res, 200, { ok: true });
};
