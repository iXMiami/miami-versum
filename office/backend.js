// Miami Versum · back-office · conversa com o banco (Supabase) e com a função do servidor.
// A chave abaixo é a PUBLISHABLE (pública): quem protege os dados são as regras do banco.
// É o mesmo login do /desk: entrou em um, está dentro do outro.
import { t } from './i18n.js';

const URL_ = 'https://yalsbvpprodoyitkikff.supabase.co';
const KEY = 'sb_publishable_xZ3m9c07A7NToo4AhmY0Vg_wIuCxlm3';
const NET_ERR = t('Sem conexão com o servidor. Tente de novo.');

export function createBackend(url = URL_, key = KEY) {
  const sb = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
    global: { headers: { 'x-portal-brand': 'versum' } },
  });
  const get = async (q) => {
    const { data, error } = await q;
    if (error) { console.warn(error); throw new Error(/^office: /.test(error.message) ? t(error.message.slice(8)) : NET_ERR); }
    return data;
  };
  const urls = new Map();
  return {
    session: async () => (await sb.auth.getSession()).data.session,
    onSignOut: (fn) => sb.auth.onAuthStateChange((e) => { if (e === 'SIGNED_OUT') fn(); }),
    hasAccess: (email) => get(sb.rpc('office_has_access', { p_email: email })),
    async sendCode(email) {
      const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw new Error(error.status === 429 ? t('Espere um minuto antes de pedir outro código.') : NET_ERR);
    },
    async verify(email, token) {
      const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
      if (error) throw new Error(error.status === 403 ? t('Este código não confere. Use o do email mais novo ou peça outro.') : error.status === 429 ? t('Muitas tentativas. Espere um minuto.') : NET_ERR);
    },
    signOut: () => sb.auth.signOut(),
    role: () => get(sb.rpc('office_role')),

    posts: () => get(sb.from('office_posts').select('*').order('created_at', { ascending: false }).limit(500)),
    post: (id) => get(sb.from('office_posts').select('*').eq('id', id).maybeSingle()),
    createPost: (p) => get(sb.from('office_posts').insert(p).select().single()),
    createPosts: (list) => get(sb.from('office_posts').insert(list).select()),
    async updatePost(id, patch) {
      const rows = await get(sb.from('office_posts').update(patch).eq('id', id).select());
      if (!rows.length) throw new Error(t('Este post não existe mais.'));
      return rows[0];
    },
    deletePost: (id) => get(sb.from('office_posts').delete().eq('id', id)),
    markPosted: (id, link) => get(sb.rpc('office_mark_posted', { p_id: id, p_link: link || null })),
    metrics: () => get(sb.from('office_metrics_latest').select('*').limit(1000)),
    followers: () => get(sb.from('office_followers').select('*').order('day', { ascending: false }).limit(400)),
    settings: async () => Object.fromEntries((await get(sb.from('office_settings').select('key,value'))).map((r) => [r.key, r.value])),
    usage: (since) => get(sb.from('office_ai_usage').select('created_at,action,cost_usd').gte('created_at', since).limit(5000)),
    staff: () => get(sb.from('office_staff').select('*').order('name')),
    addStaff: (s) => get(sb.from('office_staff').upsert(s).select()),
    removeStaff: (email) => get(sb.from('office_staff').delete().eq('email', email)),
    briefs: () => get(sb.from('briefs').select('id,created_at,ref,name,email,company,scope,data,status,thread_id').eq('brand', 'versum').order('created_at', { ascending: false }).limit(200)),

    async upload(path, blob) {
      const { error } = await sb.storage.from('office').upload(path, blob, { contentType: blob.type });
      if (error) { console.warn(error); throw new Error(t('Não consegui subir a imagem. Tente de novo.')); }
      return path;
    },
    async fileUrl(path) {
      const hit = urls.get(path);
      if (hit && hit.until > Date.now()) return hit.url;
      const { data, error } = await sb.storage.from('office').createSignedUrl(path, 3600);
      if (error) return null;
      urls.set(path, { url: data.signedUrl, until: Date.now() + 50 * 6e4 });
      return data.signedUrl;
    },
    async call(action, body = {}) {
      const { data: { session } } = await sb.auth.getSession();
      let r;
      try {
        r = await fetch(`${url}/functions/v1/office`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${session?.access_token}` },
          body: JSON.stringify({ ...body, action }),
        });
      } catch { throw new Error(NET_ERR); }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error ? t(j.error) : NET_ERR);
      return j;
    },
  };
}
