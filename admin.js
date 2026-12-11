{
const ICONS = window.BAERZ_ICONS;
const $ = (s) => document.querySelector(s);
const loginForm = $('#login'), editor = $('#editor'), list = $('#list'), msg = $('#msg');
let links = [];

const say = (text, kind = '') => { msg.textContent = text; msg.className = 'msg ' + kind; };

async function api(path, opts = {}) {
  const r = await fetch(path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...opts });
  let data = {};
  try { data = await r.json(); } catch {}
  if (!r.ok) throw Object.assign(new Error(data.error || `Erreur ${r.status}`), { status: r.status });
  return data;
}

function icon(platform) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', (ICONS[platform] || ICONS.link).d);
  svg.append(p);
  return svg;
}

function btn(text, label, onClick, cls = '') {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', label); b.title = label;
  if (cls) b.className = cls;
  b.addEventListener('click', onClick);
  return b;
}

function render() {
  list.replaceChildren();
  if (!links.length) {
    const li = document.createElement('li');
    li.className = 'empty'; li.textContent = 'Aucun lien. Ajoute-en un.';
    list.append(li);
    return;
  }
  links.forEach((l, i) => {
    const li = document.createElement('li');
    li.className = 'item';

    const ico = document.createElement('span');
    ico.className = 'ico'; ico.append(icon(l.platform));

    const sel = document.createElement('select');
    sel.setAttribute('aria-label', 'Plateforme');
    for (const [k, v] of Object.entries(ICONS)) {
      const o = document.createElement('option');
      o.value = k; o.textContent = v.label; o.selected = k === l.platform;
      sel.append(o);
    }
    sel.addEventListener('change', () => { l.platform = sel.value; ico.replaceChildren(icon(l.platform)); });

    const inp = document.createElement('input');
    inp.type = 'url'; inp.placeholder = 'https://…'; inp.value = l.url;
    inp.setAttribute('aria-label', 'URL');
    inp.addEventListener('input', () => { l.url = inp.value; });

    const acts = document.createElement('div');
    acts.className = 'acts';
    acts.append(
      btn('↑', 'Monter', () => { if (i > 0) { [links[i - 1], links[i]] = [links[i], links[i - 1]]; render(); } }),
      btn('↓', 'Descendre', () => { if (i < links.length - 1) { [links[i + 1], links[i]] = [links[i], links[i + 1]]; render(); } }),
      btn('×', 'Supprimer', () => { links.splice(i, 1); render(); }, 'del')
    );

    li.append(ico, sel, inp, acts);
    list.append(li);
  });
}

async function openEditor() {
  loginForm.hidden = true; editor.hidden = false;
  const d = await api('/api/links');
  links = (d.links || []).map((l) => ({ ...l }));
  render();
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  say('connexion…');
  try {
    await api('/api/session', { method: 'POST', body: JSON.stringify({ password: $('#pw').value }) });
    $('#pw').value = '';
    say('');
    await openEditor();
  } catch (err) { say(err.message, 'err'); }
});

$('#add').addEventListener('click', () => {
  if (links.length >= 20) return say('20 liens maximum.', 'err');
  links.push({ platform: 'link', url: '' });
  render();
  list.querySelector('.item:last-child input').focus();
});

$('#save').addEventListener('click', async () => {
  say('enregistrement…');
  try {
    const d = await api('/api/links', { method: 'PUT', body: JSON.stringify({ links: links.map((l) => ({ platform: l.platform, url: l.url.trim() })) }) });
    links = d.links.map((l) => ({ ...l }));
    render();
    say('Enregistré. Le site est à jour.', 'ok');
  } catch (err) {
    if (err.status === 401) { editor.hidden = true; loginForm.hidden = false; }
    say(err.message, 'err');
  }
});

$('#logout').addEventListener('click', async () => {
  await api('/api/session', { method: 'DELETE' }).catch(() => {});
  editor.hidden = true; loginForm.hidden = false; say('Déconnecté.');
});

api('/api/session').then((d) => d.authed && openEditor()).catch(() => {});
}
