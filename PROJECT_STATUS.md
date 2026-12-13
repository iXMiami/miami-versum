# PROJECT_STATUS — Miami Versum

## Handoff (2026-12-12, Claude)
- **Estado:** branch `claude/reel-services` (a partir do `main`): "In motion" no estilo balda.ai (cartões com rótulo, 20 itens de teste) e serviços em blocos com trabalho real. Em teste local. Produção (miamiversum.com) segue no estado do PR #2. PR #4 (foto do hero) está aberto em outra branch.
- **Prévia GitHub Pages:** https://ixmiami.github.io/miami-versum/ (fonte: `claude/reel-services`, build automático a cada push). Os clipes de referência estão versionados em `work/reel/` e entram na prévia, com créditos em `work/reel/CREDITOS.md`; os formulários Netlify não enviam lá. O resto (hero, Selected work, Brand identity, Mia) está igual ao local.
- **Rodapé:** grade de 4 colunas com marca, Menu, Contato e Newsletter; linha legal embaixo, colada nas colunas. Seção "Comece com uma call" (`#start`) removida.
- **Títulos:** sem o ponto vermelho final no hero, "Selected work", "In motion" e About; o título "Built in Miami" saiu do bloco The studio.
- **Efeito de pilha:** seções da home em "carta sobre carta" (sticky + cantos arredondados + sombra), com altura mínima de uma tela; rodapé como último cartão.
- **Selected work:** carrossel horizontal arrastável com a Miami iX em primeiro, setas, teclado e barra de progresso; ocupa uma tela e encurtou a rolagem da home.
- **Social & paid media:** bloco 16:9 com clipe de referência de criador de negócios em `work/reel/biz-creator.mp4` (versionado).
- **AI avatars & voice:** capa só com a foto da Mia no escritório (`work/mia-escritorio.webp`), sem vídeo. O modal "Watch Mia" abre o clipe de 27 s do ElevenLabs (`work/mia-eleven.mp4`), que antes rodava mudo na capa.
- **Hero:** a foto nova (escolhida pelo Marcos, 1774×887) já está nesta branch, trazida de `claude/hero-lia-v2` (PR #4). Se o PR #4 for juntado antes, este arquivo dá conflito simples; a foto é a mesma.
- **Última alteração validada:** removidos e apagados os 10 vídeos originais do carrossel (a pasta `work/reel/` foi reutilizada depois para os clipes de referência); o "In motion" agora tem só os 20 clipes de referência, e Social, AI video e AI imagery usam esses clipes; Social usa `work/reel/biz-creator.mp4`. A capa da Mia e o clipe do modal foram validados em 1440 px, 800 px e 390 px, sem erros no console. Prévia do GitHub Pages publicada nesta etapa e testada em 800 px: carrossel, modal da Mia, foto da capa e clipes de referência carregando, sem 404s. Antes: reel, serviços e carrossel de trabalhos validados no local em 800 px, 1440 px e 390 px, sem erros no console. EN/PT/ES completos.
- **Arquivos:** `index.html`, `assets/site.css`, `assets/site.js` (cache v=8, também em `about.html` e `lia.html`), `.gitignore` (`work/ref/`), `work/reel/`, `docs/decisoes-e-notas.md`.
- **Pendências:** os 20 cartões `.mi.ref` e as mídias de Social, AI video e AI imagery usam clipes de referência da comunidade Higgsfield em `work/reel/`, publicados no preview a pedido do Marcos (13/12), que assumiu a responsabilidade pelo uso. Ainda não são mídia própria: decidir se mantém ou troca antes da produção. Rótulo "Video / Imagery / AI" do reel quebra em duas linhas no celular (já vinha do PR #3). Itens da análise de 12/12 seguem abertos.
- **Próxima ação:** Marcos aprova o visual; gerar ou escolher vídeos próprios para os 20 cartões.
- **Commit:** ver `git log` da branch `claude/reel-services`.
