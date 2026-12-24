// Prévia do back-office com dados de exemplo, na memória. Não fala com o banco nem com a Meta.
import { drawSlide, loadFonts, loadImage } from '../../office/slides.js';
import { BRAND_PHOTOS, LIA_PHOTOS } from '../../office/photos.js';
import { dayKey, addDays, toast } from '../../office/util.js';
import { BRAND, RULES } from 'brand';

const now = new Date(), at = (d, h, m = 0) => { const x = addDays(now, d); x.setHours(h, m, 0, 0); return x; };
const S = (kicker, headline, body = '', image = null) => ({ kicker, headline, body, image, alt: headline });
let n = 0;
const make = (o) => ({ id: `ex${++n}`, created_at: new Date(now - n * 1000).toISOString(), created_by: 'exemplo', source: 'office', title: '', brief: '', lang: 'en', theme: 'white', slides: [], caption: '', hashtags: [], networks: ['instagram', 'facebook'], status: 'draft', planned_on: null, scheduled_at: null, published_at: null, media: [], results: {}, ...o });
const out = (o, i) => ({ status: 'published', results: { instagram: { id: `i${i}` }, facebook: { id: `f${i}` } }, ...o });

const found = [S('GEO', 'Your best client asked AI who to hire', 'Your name was not in the answer.', BRAND_PHOTOS[0]), S('The gap', 'Strong by word of mouth, invisible online', 'The people who know you recommend you. AI has never heard of you.'), S('The structure', 'Built to be understood', 'Clear services, clear pages, one voice.'), S('The strategy', 'Architecture before design', 'First what you stand for. Then how it looks.'), S('Next step', 'Is your name in the answer?', 'If not, let’s talk about why.', LIA_PHOTOS[0])];
const posts = [
  make({ title: 'Forte no boca a boca, invisível na IA', slides: found, caption: 'Your best client asked AI who to hire. Was your name in the answer?\n\nTalk to Lia at miamiversum.com/lia', hashtags: ['miamibusiness', 'GEO', 'branding'], status: 'scheduled', scheduled_at: at(1, 18, 30).toISOString(), media: [{ path: 'x' }] }),
  make({ title: 'O que é GEO, sem complicar', theme: 'black', slides: [S('GEO', 'Buyers ask AI who to hire', 'Is your business on the list?'), S('The shift', 'They used to search. Now they ask.', 'The shortlist is written before anyone opens your website.'), S('What helps', 'Be easy to understand', 'Clear pages, clear services and answers a machine can read.'), S('Next step', 'See if AI knows your business', 'Talk to Lia at miamiversum.com/lia')], caption: 'Ask ChatGPT who to hire in your area.\n\nDid it name you?', hashtags: ['GEO', 'miamibusiness'], planned_on: dayKey(addDays(now, 3)) }),
  make({ title: 'Um site em três idiomas', brief: 'Mostrar que em Miami o próximo cliente pode falar espanhol ou português, e que o site pode atender nos três idiomas.', slides: Array.from({ length: 6 }, () => S('', '')).map((s) => ({ ...s, alt: '' })), planned_on: dayKey(addDays(now, 5)) }),
  make(out({ title: 'A cara da sua marca', theme: 'red', slides: [S('Brand identity', 'A brand they recognize'), S('', 'Look. Voice. Character.')], published_at: at(-2, 12).toISOString() }, 1)),
  make(out({ title: 'Filme que move pessoas', slides: [S('Cinematic video', 'Film that moves people', '', BRAND_PHOTOS[1])], published_at: at(-5, 18).toISOString() }, 2)),
  make(out({ title: 'Conheça a Lia', theme: 'black', slides: [S('Meet Lia', 'Creative Intelligence Executive', 'Ask her anything about your next project.')], published_at: at(-9, 11, 30).toISOString() }, 3)),
];
const M = [[1, 1840, 1310, 96, 12, 31, 18], [2, 3120, 2260, 174, 21, 58, 40], [3, 1260, 940, 71, 9, 14, 6]];
const metrics = M.flatMap(([i, v, r, l, c, s, sh]) => { const post_id = posts[i + 2].id; return [{ post_id, network: 'instagram', views: v, reach: r, likes: l, comments: c, saves: s, shares: sh }, { post_id, network: 'facebook', views: Math.round(v * 0.2), reach: Math.round(r * 0.2), likes: Math.round(l * 0.15), comments: 1, saves: null, shares: 1 }]; });
const settings = { anthropic: { hint: '…exemplo' }, meta: { page_name: 'Miami Versum', ig_username: 'miamiversum', ig_id: '1', missing: [], expires_at: 0 }, last_sync: { at: at(0, 6, 15).toISOString() } };
const staff = [{ name: 'Pessoa de exemplo', email: 'equipe@exemplo.com', active: true }];
const vault = { pillars: 'Estrutura digital completa\nEstratégia consultiva\nGEO', phrases: 'Beautiful by design. Intelligent by nature.', proof: '', use: '', avoid: 'lead generation' };
const usage = [{ cost_usd: 0.07 }, { cost_usd: 0.06 }, { cost_usd: 0.08 }];
const files = new Map(), copy = (x) => JSON.parse(JSON.stringify(x)), find = (id) => posts.find((p) => p.id === id);
const OFF = () => { throw new Error('Isto funciona só no back-office de verdade.'); };

async function claude(prompt, shape) {
  const sample = await window.claude?.use?.('sample');
  if (!sample) throw new Error('O Claude não está disponível nesta prévia. Abra a página no claude.ai com a sua conta.');
  try { return await sample.json(`${BRAND}\n\n${RULES}\n\n${prompt}\n\nReply with JSON only, in this shape: ${shape}`); }
  catch (e) { throw new Error(e.code === 'rate_limited' ? 'Muitos pedidos agora. Tente em um minuto.' : e.code === 'not_granted' ? 'Você não liberou o Claude nesta página.' : 'O Claude não respondeu. Tente de novo.'); }
}
const LANG = { en: 'American English', pt: 'Brazilian Portuguese', es: 'neutral Latin American Spanish' };
const POST = '{"title":"","slides":[{"kicker":"","headline":"","body":""}],"caption":"","hashtags":[""],"alt":[""]}';
const draft = (d) => {
  if (!Array.isArray(d?.slides) || !d.slides.length) throw new Error('O Claude não conseguiu escrever este post. Tente de novo.');
  const s = (v) => (typeof v === 'string' ? v : '');
  return { draft: { title: s(d.title), slides: d.slides.slice(0, 10).map((x, i) => ({ id: s(x.id), kicker: s(x.kicker), headline: s(x.headline), body: s(x.body), alt: s(d.alt?.[i]) })), caption: s(d.caption), hashtags: (d.hashtags || []).map((h) => s(h).replace(/[#\s]/g, '')).filter(Boolean) } };
};
const calls = {
  write: async (b) => draft(await claude(`Write one ${b.count === 1 ? 'single-image post (exactly 1 slide)' : `carousel with exactly ${b.count} slides`} in ${LANG[b.lang]}. Request: ${b.brief}`, POST)),
  unfold: async (b) => ({ data: find(b.id).spinoff = { reel: 'GANCHO (0 a 3 s)\nPeople search with questions now.\n\nCORPO\nAsk an AI who to hire in your field.\n\nCHAMADA\nSave this and try it today.', stories: 'STORY 1\nWho does AI recommend in your field?\nNa tela: enquete\n\nSTORY 2\nWatch: miamiversum.com/watch\nNa tela: link', short: 'Ask an AI who to hire in your field. The answer is your new first page.', caption: 'Save this for your next brand review.' } }),
  refine: async (b) => draft(await claude(`Here is a post in ${LANG[b.lang]}: ${JSON.stringify(b.post)}\nApply this change and keep everything else exactly as it is: ${b.instruction}`, POST)),
  plan: async (b) => {
    const r = await claude(`Plan one week of posts, one per date: ${b.days.join(', ')}. Write title, brief and why in Brazilian Portuguese. Mix carousels and single images. Brief: 1 to 3 sentences. Why: one short sentence.${b.focus ? ` Focus: ${b.focus}` : ''} Do not repeat: ${posts.map((p) => p.title).join('; ')}`, '{"posts":[{"day":"YYYY-MM-DD","format":"carousel|single","title":"","brief":"","why":""}]}');
    const items = (r?.posts || []).filter((x) => b.days.includes(x.day));
    if (!items.length) throw new Error('O Claude não conseguiu montar a semana. Tente de novo.');
    return { items };
  },
  publish: async ({ id }) => { const p = find(id); Object.assign(p, { status: 'published', published_at: new Date().toISOString(), results: Object.fromEntries(p.networks.map((x) => [x, { id: x }])) }); return { ok: true }; },
  sync: async () => ({}), add_staff: async (s) => { staff.push(s); return { ok: true }; }, connect_meta: OFF, connect_anthropic: OFF, disconnect: OFF,
};
window.OFFICE_BACKEND = {
  session: async () => ({ user: { email: 'marcos@miamiversum.com' } }), onSignOut() {}, sendCode: async () => {}, verify: async () => {},
  signOut: async () => {}, role: async () => 'owner',
  posts: async () => copy(posts), createPost: async (p) => { const x = make(copy(p)); posts.unshift(x); return copy(x); },
  createPosts: async (l) => l.map((p) => { const x = make(copy(p)); posts.unshift(x); return x; }),
  updatePost: async (id, patch) => { Object.assign(find(id), copy(patch)); return copy(find(id)); },
  deletePost: async (id) => { posts.splice(posts.indexOf(find(id)), 1); },
  markPosted: async (id, link) => { Object.assign(find(id), { status: 'published', published_at: new Date().toISOString(), results: { manual: { permalink: link } } }); },
  metrics: async () => metrics, followers: async () => [{ network: 'instagram', day: dayKey(now), followers: 1284 }, { network: 'facebook', day: dayKey(now), followers: 212 }, { network: 'instagram', day: dayKey(addDays(now, -28)), followers: 1197 }, { network: 'facebook', day: dayKey(addDays(now, -28)), followers: 205 }],
  settings: async () => settings, usage: async () => usage,
  vault: async () => vault, saveVault: async (v) => { Object.assign(vault, v); }, spinoff: async (id) => find(id).spinoff || null, saveSpinoff: async (id, d) => { find(id).spinoff = d; }, proposals: async () => [], proposal: async () => null, unstick: async (id) => { find(id).status = 'failed'; }, cleanFiles: async () => {},
  staff: async () => staff, removeStaff: async (e) => { staff.splice(staff.findIndex((s) => s.email === e), 1); },
  briefs: async () => [{ company: 'Empresa de exemplo', name: 'Cliente de exemplo', email: 'cliente@exemplo.com', scope: ['Website', 'Brand identity'], created_at: at(-1, 15).toISOString(), data: { objetivo: 'Receber pedidos de orçamento pelo site', idiomas: 'Inglês e espanhol' } }],
  upload: async (path, blob) => { files.set(path, URL.createObjectURL(blob)); return path; }, fileUrl: async (p) => files.get(p) || null,
  call: async (a, b) => calls[a](b || {}),
};
// Capas dos posts de exemplo.
for (const p of posts.filter((x) => x.status === 'published')) {
  await loadFonts(); const c = document.createElement('canvas');
  drawSlide(c, p.slides[0], 0, p.slides.length, p.theme, p.slides[0].image ? await loadImage(p.slides[0].image) : null);
  files.set(p.id, c.toDataURL('image/jpeg', 0.8)); p.media = [{ path: p.id, alt: p.slides[0].headline }];
}
// A página da prévia não deixa baixar arquivos nem usar endereços com "#/".
addEventListener('click', (e) => {
  if (e.target.closest('#dl')) { e.preventDefault(); e.stopImmediatePropagation(); toast('Na prévia, baixar imagens fica desligado.'); return; }
  const a = e.target.closest('a[href^="#/"]');
  if (a) { e.preventDefault(); window.OFFICE_LOC.hash = a.getAttribute('href'); }
}, true);
await import('../../office/main.js');
