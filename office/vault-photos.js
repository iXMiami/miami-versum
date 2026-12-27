// Miami Versum · back-office · Banco de Fotos da marca ativa
import { app, loadPhotos } from './state.js';
import { $, $$, esc, busy, toast, dialog } from './util.js';
import { t } from './i18n.js';
import { photoUrl } from './photos.js';

const roleLabel = (role) => (role === 'portrait' ? t('Retrato / CTA') : t('Slide'));

export async function photoVault(el) {
  const draw = async () => {
    await loadPhotos();
    const photos = app.photos;
    el.innerHTML = `
      <header class="head"><div><h1>${t('Banco de Fotos')}</h1>
        <p>${t('Fotos da marca ativa. O carrossel gira só por este banco. Fotos de uma marca nunca aparecem na outra.')}</p></div></header>
      ${app.photosError ? `<section class="alert"><h2>${t('Não consegui abrir esta tela')}</h2><p>${esc(app.photosError)}</p></section>` : ''}
      <form class="vault-upload" id="up">
        <label class="field">${t('Enviar fotos')}<input id="files" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>
        <label class="field">${t('Uso')}<select id="role"><option value="slide">${t('Slide')}</option><option value="portrait">${t('Retrato / CTA')}</option></select></label>
        <label class="field">${t('Nome, se quiser')}<input id="label" maxlength="80" placeholder="${t('Ex.: escritório, skyline')}"></label>
        <div class="acts"><button class="btn">${t('Guardar no banco')}</button></div>
      </form>
      ${photos.length ? `<div class="vault-grid">${photos.map((p) => `
        <article class="vault-card${p.active === false ? ' off' : ''}" data-id="${esc(p.id)}">
          <img src="${esc(photoUrl(p))}" alt="${esc(p.label || roleLabel(p.role))}">
          <div class="vault-meta">
            <b>${esc(p.label || t('Sem nome'))}</b>
            <small>${roleLabel(p.role)} · ${p.active === false ? t('Inativa') : t('Ativa')}</small>
            <label class="checks"><input type="checkbox" data-act="active"${p.active === false ? '' : ' checked'}> ${t('Ativa no carrossel')}</label>
            <label class="field">${t('Uso')}<select data-act="role"><option value="slide"${p.role === 'portrait' ? '' : ' selected'}>${t('Slide')}</option><option value="portrait"${p.role === 'portrait' ? ' selected' : ''}>${t('Retrato / CTA')}</option></select></label>
            <div class="acts small">
              <label class="link file">${t('Trocar foto')}<input type="file" accept="image/jpeg,image/png,image/webp" data-act="replace"></label>
              <button type="button" class="link danger" data-act="delete">${t('Apagar')}</button>
            </div>
          </div>
        </article>`).join('')}</div>`
      : `<div class="empty"><h2>${t('Nenhuma foto neste banco')}</h2><p>${t('Envie o lote da semana ou do mês. Enquanto o banco estiver vazio, a Miami Versum continua usando as fotos fixas do site.')}</p></div>`}`;

    $('#up', el).onsubmit = (e) => {
      e.preventDefault();
      const files = [...$('#files', el).files];
      if (!files.length) return toast(t('Escolha pelo menos uma foto.'));
      busy($('#up .btn', el), t('Enviando…'), async () => {
        const role = $('#role', el).value, label = $('#label', el).value.trim();
        for (const file of files) {
          if (file.size > 8 * 1024 * 1024) throw new Error(t('A foto passou de 8 MB. Use uma menor.'));
          await app.be.addPhoto({ file, role, label });
        }
        toast(t('Fotos guardadas.'));
        await draw();
      });
    };

    $$('.vault-card', el).forEach((card) => {
      const id = card.dataset.id;
      $('[data-act=active]', card).onchange = (e) => busy(e.currentTarget, null, async () => {
        await app.be.updatePhoto(id, { active: e.currentTarget.checked });
        await draw();
      });
      $('[data-act=role]', card).onchange = (e) => busy(e.currentTarget, null, async () => {
        await app.be.updatePhoto(id, { role: e.currentTarget.value });
        await draw();
      });
      $('[data-act=replace]', card).onchange = (e) => {
        const file = e.currentTarget.files[0]; if (!file) return;
        busy(card, t('Enviando…'), async () => {
          if (file.size > 8 * 1024 * 1024) throw new Error(t('A foto passou de 8 MB. Use uma menor.'));
          const current = app.photos.find((p) => p.id === id) || {};
          await app.be.addPhoto({ file, role: current.role || 'slide', label: current.label || '' });
          await app.be.deletePhoto(id);
          toast(t('Foto trocada.'));
          await draw();
        });
      };
      $('[data-act=delete]', card).onclick = () => {
        const d = dialog(`<h2>${t('Apagar esta foto?')}</h2><p>${t('Ela sai do banco desta marca. Posts antigos que já usaram a foto não mudam.')}</p><div class="acts"><button class="btn" id="yes">${t('Apagar')}</button><button class="btn ghost" data-close>${t('Cancelar')}</button></div>`);
        $('#yes', d).onclick = (ev) => busy(ev.currentTarget, t('Apagando…'), async () => {
          await app.be.deletePhoto(id); d.close(); toast(t('Foto apagada.')); await draw();
        });
      };
    });
  };
  await draw();
}
