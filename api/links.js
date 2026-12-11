import { readLinks, writeLinks, validateLinks, isAuthed, readJson, send } from './_lib.js';

export default async function handler(req, res) {
  try {
    // Cache CDN court : moins d'appels de fonction, une modif admin apparaît en ~10 s.
    if (req.method === 'GET') return send(res, 200, { links: await readLinks() }, { 'Cache-Control': 'public, max-age=0, s-maxage=10, stale-while-revalidate=60' });

    if (req.method === 'PUT') {
      if (!isAuthed(req)) return send(res, 401, { error: 'Non autorisé.' });
      let body;
      try { body = await readJson(req); } catch { return send(res, 400, { error: 'JSON invalide.' }); }
      const links = validateLinks(body && body.links);
      if (!links) return send(res, 400, { error: 'Liens invalides : vérifie les URL (http ou https, 20 maximum).' });
      await writeLinks(links);
      return send(res, 200, { links });
    }

    res.setHeader('Allow', 'GET, PUT');
    return send(res, 405, { error: 'Méthode non autorisée.' });
  } catch (e) {
    console.error(e);
    return send(res, e.status || 500, { error: e.status ? e.message : 'Erreur serveur.' });
  }
}
