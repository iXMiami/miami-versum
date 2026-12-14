// Miami Versum · Desk · configuração
// Mesmo banco do Desk da Miami iX (Supabase miamiix-portal). A chave abaixo é a
// PUBLISHABLE (pública): quem protege os dados são as regras de segurança (RLS).
// NUNCA coloque aqui a chave secret / service_role.
// brand: 'versum' faz o banco mostrar só as contas da Miami Versum.
window.PORTAL_CONFIG = {
  url: 'https://yalsbvpprodoyitkikff.supabase.co',
  key: 'sb_publishable_xZ3m9c07A7NToo4AhmY0Vg_wIuCxlm3',
  adminEmail: 'marcos@miamisocieta.com',
  bucket: 'portal',
  brand: 'versum',
  langKey: 'mv-lang',   // o mesmo idioma escolhido no site
  maxFileMB: 50,
  maxAudioSeconds: 300
};
