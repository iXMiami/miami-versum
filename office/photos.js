// Miami Versum · back-office · fotos dos slides
// Fotos da Lia já no formato do slide: rosto em cima, espaço para o texto embaixo.
export const LIA_PHOTOS = ['lia-skyline.webp', 'lia-escritorio.webp', 'lia-carro.webp', 'lia-mural.webp'].map((f) => `/work/office/${f}`);
// Fotos da marca que já estão no site.
export const BRAND_PHOTOS = ['hero-lia-miami.webp', 'hero-office.webp', 'hero-residence.webp', 'founder.webp'].map((f) => `/work/v2/${f}`);
export const hasLia = (s) => LIA_PHOTOS.includes(s.image);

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
