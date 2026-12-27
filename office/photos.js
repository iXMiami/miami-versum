// Miami Versum · back-office · fotos dos slides
// Fotos da Lia já no formato do slide: rosto em cima, espaço para o texto embaixo.
export const LIA_PHOTOS = ['lia-skyline.webp', 'lia-escritorio.webp', 'lia-carro.webp', 'lia-mural.webp'].map((f) => `/work/office/${f}`);
// Fotos da marca que já estão no site.
export const BRAND_PHOTOS = ['hero-lia-miami.webp', 'hero-office.webp', 'hero-residence.webp', 'founder.webp'].map((f) => `/work/v2/${f}`);
export const hasLia = (s) => LIA_PHOTOS.includes(s.image);

export const photoUrl = (photo) => photo?.public_url || photo?.storage_path || '';
export const activePhotos = (photos, role) => (photos || [])
  .filter((p) => p && p.active !== false && (!role || p.role === role))
  .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || String(a.created_at || '').localeCompare(String(b.created_at || '')));

const usedCount = (url, posts) => (posts || []).filter((p) => (p.slides || []).some((s) => s.image === url)).length;
const pickLeastUsed = (pool, posts) => {
  if (!pool.length) return null;
  return pool.reduce((best, photo) => (usedCount(photoUrl(photo), posts) < usedCount(photoUrl(best), posts) ? photo : best));
};

// Depois de uma mudança do Claude, devolve cada foto ao seu slide pelo id, mesmo que ele crie, apague ou troque slides de lugar.
// before: slides com id e image. after: slides com o id que o Claude devolveu (slide novo vem com id que não existe em before).
export function keepPhotos(before, after) {
  const photo = new Map(before.map((s) => [s.id, s.image || null]));
  const out = after.map(({ id, ...s }) => {
    const image = photo.get(id) ?? null;
    photo.delete(id); // cada foto volta uma vez só, mesmo se o Claude repetir um id
    return { ...s, image };
  });
  // Se a Lia fechava o carrossel, ela continua no fechamento, com a mesma foto.
  const closing = before.at(-1), last = out.at(-1);
  if (closing && hasLia(closing) && last && (!last.image || hasLia(last))) {
    out.forEach((s) => { if (s !== last && s.image === closing.image) s.image = null; });
    last.image = closing.image;
  }
  return out;
}

// Imagem única ou fechamento do carrossel. Os posts vêm do mais recente ao mais antigo.
export function withLia(slides, posts = []) {
  if (!slides.length || slides.at(-1).image || slides.some(hasLia)) return slides;
  const last = posts.find((p) => p.slides.some(hasLia))?.slides.findLast(hasLia)?.image;
  const pool = LIA_PHOTOS.filter((u) => u !== last);
  const used = (u) => posts.filter((p) => p.slides.some((s) => s.image === u)).length;
  const photo = (pool.length ? pool : LIA_PHOTOS).reduce((a, b) => (used(b) < used(a) ? b : a));
  return slides.map((s, i) => (i === slides.length - 1 && !s.image ? { ...s, image: photo } : s));
}

// Quando o Banco de Fotos da marca tem fotos ativas, o carrossel gira por elas.
// Sem fotos no cofre, a Versum continua com as fotos fixas da Lia; as outras marcas ficam sem foto automática.
export function applyBrandPhotos(slides, { brand = 'versum', photos = [], posts = [] } = {}) {
  const vault = activePhotos(photos);
  if (!vault.length) return brand === 'versum' ? withLia(slides, posts) : slides;
  const slidePool = activePhotos(photos, 'slide');
  const portraits = activePhotos(photos, 'portrait');
  const general = slidePool.length ? slidePool : vault;
  // Marcos Vorn: foto só no CTA final, de preferência um retrato. Capa e miolo ficam sem foto.
  if (brand === 'marcosvorn') {
    return slides.map((s, i) => {
      const last = slides.length > 1 && i === slides.length - 1;
      if (!last) return s.image ? { ...s, image: null } : s;
      if (s.image) return s;
      const pool = portraits.length ? portraits : general;
      const photo = pickLeastUsed(pool, posts);
      return photo ? { ...s, image: photoUrl(photo) } : s;
    });
  }
  return slides.map((s, i) => {
    if (s.image) return s;
    const last = slides.length > 1 && i === slides.length - 1;
    const pool = last && portraits.length ? portraits : general;
    const photo = pickLeastUsed(pool, posts);
    return photo ? { ...s, image: photoUrl(photo) } : s;
  });
}

export function pickerPhotos({ brand = 'versum', photos = [] } = {}) {
  const vault = activePhotos(photos).map(photoUrl).filter(Boolean);
  if (vault.length) return vault;
  return brand === 'versum' ? [...LIA_PHOTOS, ...BRAND_PHOTOS] : [];
}
