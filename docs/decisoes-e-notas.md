# Decisões e notas: Miami Versum

Registro do que foi decidido. Adicione no topo, com data.

## 24/12/2026
- Back-office único em /office (um login, um menu), pedido pelo Marcos. Piloto com Instagram e Facebook; TikTok e X depois. Desk, briefs e pagamento abrem dentro dele.
- Só o email de dono da Miami Versum entra (o email da Miami iX não entra). Equipe só se o Marcos colocar em Conexões, com confirmação; vê só conteúdo e pagamento.
- Inglês e português em todas as telas (office/i18n.js; o texto em português é a chave).
- Chaves da Meta e do Claude são coladas na tela Conexões e ficam no cofre do banco. Nunca no repositório nem no navegador.
- Publicação pela API oficial da Meta. Testado só com Meta e Claude simulados; falta o teste com as contas de verdade.
- O banco e a função ficam no repositório privado do portal (iXMiami/miami-ix-production, branch claude/versum-office). Aqui fica só o site, porque este repositório é público.
- Banco e função no ar em 23/12 à noite, com o ok do Marcos. O site sai no zip deploy-2026-12-23-back-office.zip, que o Marcos arrasta no Netlify.
- scripts/ e docs/ não entram no zip do site.

## 16/12/2026
- Nova visão do Marcos: "Intelligent Digital Experiences". Assinatura "Beautiful by design. Intelligent by nature." e "Designed in Miami. Ready for the world.". Todo site da Versum nasce com IA integrada.
- Homepage v3 em prévia (branch claude/nova-visao): Hero, Selected Work, In Motion, The Studio, Intelligent Experiences (história das 21h47), Multilingual, Capabilities (6 serviços), Creativity Meets Industry (Baron, Mr. Plastic, Alltool como "Independent Design Concept", separado do portfólio), Process (Discover/Create/Connect), Meet Lia, Contact (nome, empresa, e-mail, telefone opcional), Footer. EN/PT/ES em assets/copy-v3.js.
- Planos (Essential/Signature/Presence), custos e a divisão Versum x Miami iX são internos: não publicar.
- Contatos que a Lia salva (save_contact) agora vão para o formulário Netlify "lia-lead" (antes o evento não era ouvido por ninguém).
- Nada vai para miamiversum.com sem o ok do Marcos; promessas ainda não validadas ficam fora da produção.

## 14/12/2026
- Brief do site (/brief) e Desk do cliente (/desk), pedidos pelo Marcos. Mesmo sistema do miamiix.one/brief e /desk: mesmo banco (Supabase miamiix-portal), mesmo Desk do admin (miamiix.one/desk), contas marcadas como "Miami Versum".
- O brief é só de site (~5 min). Ao enviar, o banco cria o cliente, o projeto e a primeira demanda com o brief e os arquivos. O convite de acesso não sai automático: o Marcos entra em contato.
- Isolamento: cada site manda o cabeçalho x-portal-brand; cliente da Versum só entra e só vê a Versum, e o da Miami iX só a Miami iX.
- desk/app.js é cópia do client/app.js da Miami iX (mantenha iguais). desk/i18n.js é gerado do i18n.js de lá, trocando o nome da marca.
- Topo do brief sempre claro. Sem preço, prazo, depoimentos ou cases nessas páginas.

## 03/12/2026
- Criado este repositório para guardar o site, a identidade visual e as decisões da Miami Versum no GitHub.
- Prévias de clientes passam a ser publicadas pelo GitHub (Pages), não por novos projetos no Netlify.
- O site oficial segue em miamiversum.com (Netlify `miamiversum`). Este repo não altera o Netlify.

## 12/12/2026
- Novo site a partir do HTML de prévia do Marcos, com os itens aprovados por cartão: Lia por voz e chat, formulário de contato e newsletter (Netlify), EN/PT/ES, processo, "How to start", 8 trabalhos (com Flavia Duarte e YOENSO), vídeo da Mia funcionando, imagens fora do HTML, SEO/GA e a página /lia.
- Fundador: muda só a foto (retrato P&B no Colony Hotel).
- O bloco do fundador saiu da página principal e foi para a página About (/about), com link no menu e no rodapé.
- Journal não entra.
- Fonte dos títulos: Bricolage Grotesque (Google Fonts), porque a fonte embutida na prévia estava corrompida.
- Revisões aprovadas: contraste no bloco vermelho, área de toque de 44 px, "Contato" no menu do celular, rodapé do cartão da Lia no celular, H1 na /lia.
- miamiversum.com só muda com o ok do Marcos depois da prévia.

## 2026-12-21: seção "Three Structures. One Standard."
- `#structures` na home (EN/PT/ES), entre GEO e Capabilities. Usa os componentes existentes (`.v3-head`, `.proc`, `.v3-big`, `.cta.dark`), sem tokens novos. Foundation, Signature e Authority ficam em inglês nos três idiomas. Textos `ts_*` em `assets/copy-v4.js`.
- Os botões usam `data-lia-talk` + `data-lia-structure`: a Lia abre a conversa já citando a estrutura (`lia.js`).
- `pt/` e `es/` foram editados direto: `scripts/build-locales.mjs` está atrás do site no ar e sobrescreveria os metadados sociais dessas páginas.

## 2026-12-23: página da Lia e vídeo "See who gets found"
- `/lia`: só o nome "Lia" e o que ela faz; saiu o bloco com foto, nome e cargo.
- Botão "See who gets found" (`data-watch`) na `/lia` e na home, no lugar do botão de agendar. Abre `assets/watch.js`: tela cheia com som no próprio toque, endereço `/watch`, botão Back. `watch.html` atende quem abre `/watch` direto.
- O vídeo em inglês vale para os três idiomas até Marcos produzir os outros (trocar em `VIDEOS`, em `assets/watch.js`).
- O link de agendar no cartão da Lia só aparece quando ela oferece a call ou quando a voz falha.
- Seção de contato (formulário e link de agendar) saiu da home em EN/PT/ES. Todos os botões de contato levam para a Lia: `#meet` na home, `/lia` nas outras páginas, `#lia` dentro da `/lia`. Links antigos `/#contact` caem em `#meet`.
- `/lia`: cargo em IBM Plex Mono e frase em Inter 800, na mesma grade de 560px do cartão.
- Imagens de compartilhamento: todas as páginas usam a da home nova (`og-hero-20261217-*`), inclusive `/watch` e `/lia` (pedido do Marcos). A antiga "Built in Miami" não existe mais (`og-image.jpg` agora é cópia da home). Ao trocar uma imagem, use nome de arquivo novo: os apps guardam a antiga pelo endereço.
- Todo carrossel com 3 slides ou mais recebe uma foto da Lia no último slide, a que menos apareceu nos posts (withLia, em office/content.js). Dá para trocar ou tirar no editor. Fotos já recortadas em work/office/.
- Login: a tela do código tem "Pedir outro código", liberado depois de um minuto, que é o limite do servidor.
- Arte dos carrosséis (escolha do Marcos): a mesma dos posts antigos do Instagram. Grade tracejada que continua de um slide para o outro, preto e branco alternados, virada da frase em destaque, título grande.
- A foto grande da Lia fecha o carrossel, junto do convite. As quatro fotos são as que ele mandou, com o fundo ampliado acima do cabelo.
- Várias linhas no texto do slide viram lista numerada.
