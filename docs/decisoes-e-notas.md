# Decisões e notas: Miami Versum

Registro do que foi decidido. Adicione no topo, com data.

## 27/12/2026
- Nos slides com foto da Miami Versum, o bloco de etiqueta, título e texto desce mais 36 px, com o mesmo Y em todos os slides do carrossel. O vão entre título e texto fica menor para o bloco de 3 linhas continuar acima da grade. O CTA do último slide permanece no mesmo lugar. Slides só de tipografia e a arte do Marcos Vorn ficam iguais. Sem deploy no Netlify.
- No Criar post, entra o formato Carrossel X (4 slides): o Claude escreve 4 slides e o destino padrão é só o X. O carrossel de 6 slides marca Instagram, Facebook e Threads, e deixa o X desmarcado. Se alguém marcar o X com mais de 4 slides, o formulário avisa que o X só aceita 4 imagens. Sem deploy no Netlify.
- Nos slides com foto da Miami Versum, o bloco de etiqueta, título e texto desce para o terço inferior, com o mesmo Y em todos os slides do carrossel. O CTA do último slide e a grade de baixo continuam livres. Slides só de tipografia e a arte do Marcos Vorn ficam iguais. Sem deploy no Netlify.
- No carrossel do Marcos Vorn, os slides 01–05 juntam pílula, título e texto num bloco só, centrado entre o filete do topo e o do rodapé. Pílula e título continuam no mesmo Y em todos esses slides. O CTA 06 e a arte da Miami Versum ficam iguais. Sem deploy no Netlify.
- Nos slides com foto da Miami Versum, a etiqueta e o título começam no mesmo Y em todos os slides do carrossel. O corpo desce a partir do título, com folga para até 3 linhas e para o CTA do último slide. Título e texto da foto também saem no mesmo tamanho. Sem deploy no Netlify.
- No carrossel do Marcos Vorn, os slides 01–05 usam o layout editorial: pílula e título no mesmo Y, espaço aberto no meio, e o texto de apoio junto ao rodapé. A capa também mostra o texto quando ele existe. O CTA 06 continua com a foto circular e o texto equilibrado abaixo dela. Sem deploy no Netlify.
- No carrossel, os slides de tipografia (01–05) usam o mesmo tamanho de título e de texto, na Versum e no Marcos Vorn. A prévia e o JPEG exportado seguem essa medida. O slide de foto/CTA continua no layout próprio. Sem deploy no Netlify.
- Carrossel do Marcos Vorn: foto só no CTA final (retrato circular P&B, recorte alto para não cortar a cabeça). Capa e slides 01–05 ficam só com tipografia da Opção 2. A arte da Miami Versum continua igual. No back-office em inglês, o seletor mostra Brand / + New brand, e o botão de rede pendente também sai em inglês. Sem deploy no Netlify.

## 26/12/2026
- Polimento visual da Opção 2 do Marcos Vorn: capa sem faixa cinza sob a foto, badges em pílula, mais respiro entre título e texto, corpo menor, e barra de progresso no slide de CTA. A arte da Miami Versum continua igual. Sem deploy no Netlify.
- O `/office/` multi-marca que já estava no ar entrou neste repositório. Em cima dele: carrossel Marcos Vorn na Opção 2 (Miami Vice Editorial, teal `#00A8B5` / cyan `#18D2DE`), correção do Publicar agora em Arte pronta (passa por `scheduled`, sem `draft` → `publishing`), e Banco de Fotos por marca.
- A arte da Miami Versum (vermelho `#ff3316` e layout atual) permanece igual. Sem deploy no Netlify neste passo.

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
- Hero da home: a foto da Lia com a Lamborghini foi trocada pela imagem escolhida pelo Marcos (`Pasted 2026-12-12 at 7.59.42 PM.png`, 1774×887). Mesmos arquivos (`work/v2/hero-lia-miami.webp` e `-1280.webp`), no tamanho original, sem ampliar; o `srcset` passou de 2240w para 1774w.
