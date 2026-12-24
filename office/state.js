// Miami Versum · back-office · estado dividido entre as telas
export const app = { be: null, role: null, email: '', posts: [], settings: {}, open: null };
export const go = (hash) => { if (location.hash === hash) app.open(); else location.hash = hash; };
export async function reload() { app.posts = await app.be.posts(); }
