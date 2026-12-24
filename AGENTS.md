A governança carregada na sessão do operador prevalece sobre este arquivo em prévia, assinatura e publicação. Não copie essa governança para cá.

# Guia para agentes de IA (Claude, Grok Build, Cursor, Codex)

**Projeto:** Miami Versum, estúdio criativo do Marcos (dono da conta iXMiami). Fale com ele em português brasileiro.

## Onde está cada coisa
- `index.html` e `lia.html`: as páginas. Estilo em `assets/site.css`, textos EN/PT/ES e comportamento em `assets/site.js`, imagens em `work/v2/`. A Lia usa `lia.js` e `lia-chat.js`.
- `lia.js`, `lia-chat.js`: a Lia, Creative Intelligence Executive.
- `work/`: imagens do portfólio (carregadas por `work/${nome}.jpg` no JS).
- `privacy.html`, `terms.html`: páginas legais.
- `docs/identidade-visual.md`: cores e fontes. Use sempre essas.
- `docs/decisoes-e-notas.md`: histórico de decisões. Leia antes de mudar algo e registre o que decidir.

## Regras
- Site estático, sem build. Edite os arquivos direto.
- Produção: miamiversum.com no Netlify (`miamiversum`). Não publique no Netlify sem ok do Marcos.
- Prévia: GitHub Pages deste repositório (https://ixmiami.github.io/miami-versum/).
- Nunca coloque chaves de API ou senhas no repositório.
