# Decisões e notas: Miami Versum

Registro do que foi decidido. Adicione no topo, com data.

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
- Removida a seção "Comece com uma call" (`#start`), com os cartões de preço "$0" e "Sob medida", a pedido do Marcos (12/12). Saíram também o CSS e as chaves de tradução dela.
- Rodapé refeito em grade de 4 colunas (marca + frase, Menu, Contato, Newsletter), com a linha legal embaixo (copyright à esquerda, políticas ao lado) e "Back to top" na coluna da marca. Placeholder da newsletter encurtado para "Your e-mail" e o campo deixou de estourar a borda.
- Removido o título "Built in Miami" do bloco The studio (ficam a etiqueta e o parágrafo). Removidos também os pontos vermelhos finais dos títulos: hero ("Get chosen"), "Selected work", "In motion" e "Directed by Marcos" no About.
- Selected work virou carrossel horizontal arrastável (mouse), com setas de 44 px, teclado (←/→), encaixe por cartão e barra de progresso. A Miami iX é o primeiro cartão; os outros sete vêm na sequência, sem mexer nas chaves de tradução (a ordem é só de exibição). A seção passou a ocupar uma tela, reduzindo a rolagem da home.
- Seções da home com efeito "carta sobre carta" (stacking): cada seção é sticky, tem no mínimo uma tela de altura e cantos superiores arredondados com sombra; a seguinte desliza por cima e a anterior fica visível atrás. A altura de encaixe é calculada em JS (`--stick`), e a navegação por âncoras mede a posição de fluxo com o sticky desligado para não errar o alvo. O rodapé entra como último cartão.
- Rodapé compactado: a linha legal perdeu o `margin-top` e o espaçamento entre linhas da grade diminuiu, aproximando copyright e políticas das colunas.
- Social & paid media (bloco de serviços): clipe de referência de criador de negócios falando para a câmera (`work/reel/biz-creator.mp4`, 7 s, 600×338, mudo, loop; créditos em `work/reel/CREDITOS.md`). O bloco voltou ao formato 16:9 e o chip virou "Business creator" / "Criador de negócios" / "Creador de negocios".
- Brand identity (bloco de serviços): imagem do site da Flavia Duarte (`work/v2/flavia.webp`), no lugar da Miami Società.
- Referência balda.ai (pedido do Marcos): o bloco "In motion" virou faixa de cartões com rótulo (cantos arredondados, larguras mistas, etiqueta tipo "Fashion film"), e os serviços viraram blocos grandes, cada um com imagem ou vídeo de trabalho, número, texto aprovado, etiquetas e botão. Textos e vídeos do balda.ai não foram copiados.
- A pedido do Marcos (13/12), os clipes de referência da comunidade Higgsfield foram publicados no preview do GitHub; ele assumiu a responsabilidade pelo uso. Saíram de `work/ref/` (fora do Git) para `work/reel/` (versionado), com créditos em `work/reel/CREDITOS.md`. Ainda não são mídia própria: substituir quando possível.
- Por ordem do Marcos, os 10 itens originais do carrossel "In motion" (pasta `work/reel/`: yacht, neon, skyline, marina, office, nativity, mug, ornament, tumbler, acai) foram removidos do site e apagados do repositório (continuam no histórico do Git). Os blocos de serviço que usavam esses arquivos passaram a usar clipes de teste.
- Prévia da branch no GitHub Pages: https://ixmiami.github.io/miami-versum/ (12/12). A fonte do Pages passou de `main` para `claude/reel-services` e o build é automático a cada push. Os clipes de referência foram movidos de `work/ref/` (ignorado) para `work/reel/` (versionado) e agora aparecem na prévia; os formulários Netlify não enviam no Pages. Quando a branch entrar na `main`, a fonte volta para `main`.
- AI avatars & voice: a capa passou a ser só a foto da Mia no escritório (`work/mia-escritorio.webp`, 1122×1402, a partir de `mia_escritorio-consulta_001.png`), sem vídeo rodando. O botão "Watch Mia" agora abre o clipe de 27 s gerado no ElevenLabs (`work/mia-eleven.mp4`, 832×1088, sem som), que antes rodava mudo na capa. O bloco segue em formato retrato (3:4). O filme antigo de 58 s (`work/mia-avatar.mp4`) ficou no repositório, sem uso no site.
