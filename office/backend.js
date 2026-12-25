// Miami Versum · back-office · conversa com o banco (Supabase) e com a função do servidor.
// A chave abaixo é a PUBLISHABLE (pública): quem protege os dados são as regras do banco.
// É o mesmo login do /desk: entrou em um, está dentro do outro.
import { t } from './i18n.js';

const URL_ = 'https://yalsbvpprodoyitkikff.supabase.co';
const KEY = 'sb_publishable_xZ3m9c07A7NToo4AhmY0Vg_wIuCxlm3';
const NET_ERR = t('Sem conexão com o servidor. Tente de novo.');

// O navegador corta pedidos quando a página some. Com keepalive o salvamento termina mesmo assim; o limite dele é 64 KB.
let leaving = false;
window.addEventListener('pagehide', () => { leaving = true; }); window.addEventListener('pageshow', () => { leaving = false; });
const lasting = (input, init = {}) => fetch(input, (leaving || document.visibilityState === 'hidden') && init.method === 'PATCH' && typeof init.body === 'string' && new Blob([init.body]).size < 6e4 ? { ...init, keepalive: true } : init);

export function createBackend(url = URL_, key = KEY) {
  const sb = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
    global: { headers: { 'x-portal-brand': 'versum' }, fetch: lasting },
  });
  const get = async (q) => {
    const { data, error } = await q;
    if (error) { console.warn(error); throw new Error(/^office: /.test(error.message) ? t(error.message.slice(8)) : NET_ERR); }
    return data;
  };
  // Busca tudo, de 500 em 500. A ordem precisa ser única para nenhuma linha se repetir ou sumir entre as páginas.
  const all = async (q) => {
    const out = [];
    for (let from = 0; ; from += 500) {
      const rows = await get(q().range(from, from + 499));
      out.push(...rows);
      if (rows.length < 500) return out;
    }
  };
  const urls = new Map();
  return {
    session: async () => (await sb.auth.getSession()).data.session,
    onSignOut: (fn) => sb.auth.onAuthStateChange((e) => { if (e === 'SIGNED_OUT') fn(); }),
    // Não cria usuário e não conta se o email tem acesso: quem não tem recebe a mesma resposta e nenhum código.
    async sendCode(email) {
      const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } });
      if (error && error.code !== 'otp_disabled' && error.code !== 'user_not_found') throw new Error(error.status === 429 ? t('Espere um minuto antes de pedir outro código.') : NET_ERR);
    },
    async verify(email, token) {
      const { error } = await sb.auth.verifyOtp({ email, token, type: 'email' });
      if (error) throw new Error(error.status === 403 ? t('Este código não confere. Use o do email mais novo ou peça outro.') : error.status === 429 ? t('Muitas tentativas. Espere um minuto.') : NET_ERR);
    },
    signOut: () => sb.auth.signOut(),
    role: () => get(sb.rpc('office_role')),

    posts: () => all(() => sb.from('office_posts').select('*').order('created_at', { ascending: false }).order('id')),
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
    metrics: () => all(() => sb.from('office_metrics_latest').select('*').order('post_id').order('network')),
    followers: () => get(sb.from('office_followers').select('*').order('day', { ascending: false }).limit(400)),
    spinoff: async (id) => (await get(sb.from('office_spinoffs').select('data').eq('post_id', id).maybeSingle()))?.data || null,
    saveSpinoff: (id, data) => get(sb.from('office_spinoffs').update({ data }).eq('post_id', id).select().single()),
    proposals: () => get(sb.from('office_proposals').select('brief_id,status')),
    proposal: (briefId) => get(sb.from('office_proposals').select('*').eq('brief_id', briefId).maybeSingle()),
    saveProposal: (id, patch) => get(sb.from('office_proposals').update(patch).eq('id', id).select().single()),
    radar: () => get(sb.from('office_radar').select('*').order('hits', { ascending: false }).order('last_at', { ascending: false }).order('id')),
    saveRadar: (id, patch) => get(sb.from('office_radar').update(patch).eq('id', id).select().single()),
    audits: () => get(sb.from('office_audits').select('id,company,url,status,created_at').order('created_at', { ascending: false }).limit(200)),
    audit: (id) => get(sb.from('office_audits').select('id,token,url,company,city,niche,lang,status,data,amount,created_at,sent_at,viewed_at,paid_at,pay_receipt').eq('id', id).maybeSingle()),
    saveAudit: (id, patch) => get(sb.from('office_audits').update(patch).eq('id', id).select().single()),
    deleteAudit: (id) => get(sb.from('office_audits').delete().eq('id', id)),
    leads: () => all(() => sb.from('office_leads').select('id,search_id,segment,company,category,address,city,phone,phone_kind,website,email,contact,rating,reviews,score,fit,why,stage,next_action,next_action_date,estimated_value,final_value,contacted_at').order('id')),
    leadSearches: () => get(sb.from('office_lead_searches').select('id,segment,kind,area,status,found,added,created_at').order('created_at', { ascending: false }).limit(200)),
    lead: (id) => get(sb.from('office_leads').select('*').eq('id', id).maybeSingle()),
    leadEvents: (id) => get(sb.from('office_lead_events').select('id,at,kind,body').eq('lead_id', id).order('at', { ascending: false }).order('id', { ascending: false }).limit(300)),
    async saveLead(id, patch) {
      const rows = await get(sb.from('office_leads').update(patch).eq('id', id).select('id'));
      if (!rows.length) throw new Error(t('Este lead não existe mais.'));
    },
    deleteLead: (id) => get(sb.from('office_leads').delete().eq('id', id)),
    addLeadEvent: (e) => get(sb.from('office_lead_events').insert(e)),
    dropLeadEvent: (id) => get(sb.from('office_lead_events').delete().eq('id', id)),
    waChats: () => all(() => sb.from('office_wa_chats').select('id,phone,username,name,blocked,unread,last_text,last_dir,last_at,last_in_at,lead:office_leads(id,company,stage)').order('last_at', { ascending: false, nullsFirst: false }).order('id')),
    waMessages: async (id) => (await get(sb.from('office_wa_messages').select('id,dir,kind,body,media,status,error,at').eq('chat_id', id).order('at', { ascending: false }).order('seq', { ascending: false }).limit(300))).reverse(),
    waUnread: async () => (await get(sb.from('office_wa_chats').select('unread').gt('unread', 0))).reduce((a, c) => a + c.unread, 0),
    // A página do lead abre mesmo que as conversas não venham.
    async waLead(id) {
      const { data, error } = await sb.from('office_wa_chats').select('id,name,office_wa_messages(dir,body,at)').eq('lead_id', id).neq('office_wa_messages.status', 'failed').order('last_at', { ascending: false }).order('at', { referencedTable: 'office_wa_messages', ascending: false }).order('seq', { referencedTable: 'office_wa_messages', ascending: false }).limit(4, { referencedTable: 'office_wa_messages' }).limit(1);
      if (error) console.warn(error);
      return data?.[0] ? { id: data[0].id, name: data[0].name, messages: data[0].office_wa_messages.reverse() } : null;
    },
    saveWaChat: (id, patch) => get(sb.from('office_wa_chats').update(patch).eq('id', id)),
    // Apaga a conversa primeiro: se ela estiver bloqueada, o banco recusa e os arquivos ficam.
    async deleteWaChat(id) {
      const { data } = await sb.storage.from('office_wa').list(id, { limit: 1000 });
      await get(sb.from('office_wa_chats').delete().eq('id', id));
      if (data?.length) { const { error } = await sb.storage.from('office_wa').remove(data.map((f) => `${id}/${f.name}`)); if (error) console.warn(error); }
    },
    waFileUrl: async (path, download) => { const { data, error } = await sb.storage.from('office_wa').createSignedUrl(path, 3600, download ? { download } : undefined); if (error) console.warn(error); return data?.signedUrl || null; },
    unstick: (id) => get(sb.rpc('office_unstick', { p_id: id })),
    settings: () => get(sb.rpc('office_status')),
    vault: async () => (await get(sb.from('office_vault').select('data').maybeSingle()))?.data || {},
    saveVault: (data) => get(sb.from('office_vault').update({ data }).eq('id', true).select().single()),
    usage: (since) => get(sb.from('office_ai_usage').select('created_at,action,cost_usd').gte('created_at', since).limit(5000)),
    staff: () => get(sb.from('office_staff').select('*').order('name')),
    removeStaff: (email) => get(sb.from('office_staff').delete().eq('email', email)),
    briefs: () => get(sb.from('briefs').select('id,created_at,ref,name,email,company,scope,data,status,thread_id').eq('brand', 'versum').order('created_at', { ascending: false }).limit(200)),

    async upload(path, blob) {
      const { error } = await sb.storage.from('office').upload(path, blob, { contentType: blob.type });
      if (error) { console.warn(error); throw new Error(t('Não consegui subir a imagem. Tente de novo.')); }
      return path;
    },
    async uploadVideo(path, file) {
      const { error } = await sb.storage.from('office_video').upload(path, file, { contentType: file.type });
      if (error) { console.warn(error); throw new Error(t('Não consegui subir o vídeo. Tente de novo.')); }
      return path;
    },
    videoUrl: async (path, download) => (path ? (await sb.storage.from('office_video').createSignedUrl(path, 3600, download ? { download } : undefined)).data?.signedUrl || null : null),
    async deleteVideo(path) { const { error } = await sb.storage.from('office_video').remove([path]); if (error) console.warn(error); },
    // Apaga as imagens do post que ninguém usa mais. Deixa as dos últimos 10 minutos, que podem estar sendo postas agora.
    async cleanFiles(id, keep = [], all = false) {
      const drop = [];
      for (const dir of [id, `${id}/fotos`]) {
        const { data, error } = await sb.storage.from('office').list(dir, { limit: 1000 });
        if (error) { console.warn(error); return; }
        for (const f of data) {
          const path = `${dir}/${f.name}`;
          if (f.id && !keep.includes(path) && (all || Date.now() - new Date(f.created_at) > 6e5)) drop.push(path);
        }
      }
      if (drop.length) { const { error } = await sb.storage.from('office').remove(drop); if (error) console.warn(error); }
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
