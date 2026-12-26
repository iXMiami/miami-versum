// Miami Versum · back-office · estado dividido entre as telas
export const app = {
  be: null, role: null, email: '', posts: [], settings: {},
  open: null, brand: localStorage.getItem('mv-office-brand') || 'versum', brands: [],
  artePronta: false, // Modo arte pronta: publica imagem como feita upload
  photos: [],
};

export async function loadPhotos() {
  try { app.photos = await app.be.photos(); app.photosError = ''; }
  catch (e) { console.warn(e); app.photos = []; app.photosError = e.message; }
  return app.photos;
}

/** Carrega marcas do backend e persiste a escolha em localStorage */
export async function loadBrands() {
  const brands = await app.be.brands();
  app.brands = brands;
  // Atualiza global a partir do localStorage (ou usa primeira como default)
  const saved = localStorage.getItem('mv-office-brand');
  if (saved && brands.some((b) => b.slug === saved)) {
    app.brand = saved;
  } else {
    app.brand = 'versum';
    localStorage.setItem('mv-office-brand', 'versum');
  }
  // Recarrega a tela atual para aplicar o novo brand
  app.be.setBrand(app.brand);
}

/** Troca a marca ativa, persiste e recarrega a tela */
export function setBrand(brandSlug) {
  if (!app.brands.some((b) => b.slug === brandSlug)) return;
  app.brand = brandSlug;
  localStorage.setItem('mv-office-brand', brandSlug);
  // Recarrega a rota atual para aplicar as mudanças de brand
  app.be.setBrand(brandSlug);
  location.reload();
}

export const go = (hash) => { if (location.hash === hash) app.open(); else location.hash = hash; };
export async function reload() { app.posts = await app.be.posts(); }

/** Helper: retorna o nome exibível da marca */
export const brandName = (slug) => ({ versum: 'Miami Versum', marcosvorn: 'Marcos Vorn' }[slug] || slug);

/** Helper: verifica se é a marca default */
export const isDefaultBrand = (slug) => slug === 'versum';
