import { checkPassword, isAuthed, sessionCookie, clearCookie, readJson, send } from './_lib.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// GET : état de la session · POST : connexion · DELETE : déconnexion
export default async function handler(req, res) {
  if (req.method === 'GET') return send(res, 200, { authed: isAuthed(req) });

  if (req.method === 'POST') {
    if (!process.env.ADMIN_PASSWORD) return send(res, 503, { error: 'ADMIN_PASSWORD manquant dans les variables d’environnement.' });
    let body;
    try { body = await readJson(req); } catch { return send(res, 400, { error: 'JSON invalide.' }); }
    if (!checkPassword(body && body.password)) {
      await sleep(800); // freine les essais en série
      return send(res, 401, { error: 'Mot de passe incorrect.' });
    }
    return send(res, 200, { authed: true }, { 'Set-Cookie': sessionCookie() });
  }

  if (req.method === 'DELETE') return send(res, 200, { authed: false }, { 'Set-Cookie': clearCookie() });

  res.setHeader('Allow', 'GET, POST, DELETE');
  return send(res, 405, { error: 'Méthode non autorisée.' });
}
