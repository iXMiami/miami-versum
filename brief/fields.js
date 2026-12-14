/* Miami Versum · Brief do projeto · perguntas e textos (EN/PT/ES)
   Baseado no brief da Miami iX (miamiix.one/brief), enxuto (~5 minutos). O cliente escolhe os serviços
   (os mesmos 6 do site) e só aparecem as perguntas dos serviços escolhidos (campo "show" da seção).
   O "id" de cada campo é a chave gravada no banco: não renomeie um id que já tenha respostas. */
(function () {
  function o(v, en, pt, es) { return { v: v, en: en, pt: pt || en, es: es || pt || en }; }
  function l(en, pt, es) { return { en: en, pt: pt, es: es }; }

  var UI = {
    en: {
      tag: 'Project brief',
      prepared: 'Prepared for {c}',
      h1: 'Let’s start your project.',
      lead: 'A few questions so we understand your business before we start. Answer what you know. What you don’t, we define together.',
      meta: 'About 5 minutes · Your answers are kept on this device until you send',
      req: 'Required',
      pick: 'Choose one or more',
      pickOne: 'Choose one',
      drop: 'Drop files here or choose from your device',
      dropSub: 'Logo, photos, videos, references. Up to 50 MB per file.',
      remove: 'Remove',
      tooBig: '{n} is larger than 50 MB. Share it as a link instead.',
      tooMany: 'Up to 20 files per brief.',
      send: 'Send brief',
      sending: 'Sending…',
      uploading: 'Uploading {i} of {n}…',
      privacy: 'Your answers go directly to Marcos and stay private.',
      missing: 'Please fill in the required fields.',
      badEmail: 'Please check your email address.',
      failed: 'Something went wrong while sending. Your answers are still here. Please try again.',
      doneK: 'Brief received',
      doneH: 'Thank you.',
      doneP: 'Marcos will review your brief and reach out to start your project.',
      doneBack: 'Back to Miami Versum',
      saved: 'Saved on this device',
      clear: 'Start over',
      clearConfirm: 'Clear all answers on this device?',
      sentBy: 'Brief sent by {n} on {d}',
      title: 'Brief'
    },
    pt: {
      tag: 'Brief do projeto',
      prepared: 'Preparado para {c}',
      h1: 'Vamos começar o seu projeto.',
      lead: 'Algumas perguntas para a gente entender o seu negócio antes de começar. Responda o que você já sabe. O que ainda não sabe, a gente define junto.',
      meta: 'Cerca de 5 minutos · Suas respostas ficam salvas neste aparelho até você enviar',
      req: 'Obrigatório',
      pick: 'Escolha uma ou mais',
      pickOne: 'Escolha uma',
      drop: 'Arraste os arquivos aqui ou escolha no seu aparelho',
      dropSub: 'Logo, fotos, vídeos, referências. Até 50 MB por arquivo.',
      remove: 'Remover',
      tooBig: '{n} passa de 50 MB. Mande como link.',
      tooMany: 'Até 20 arquivos por brief.',
      send: 'Enviar brief',
      sending: 'Enviando…',
      uploading: 'Enviando {i} de {n}…',
      privacy: 'Suas respostas vão direto para o Marcos e ficam privadas.',
      missing: 'Preencha os campos obrigatórios.',
      badEmail: 'Confira o seu email.',
      failed: 'Algo deu errado no envio. Suas respostas continuam aqui. Tente de novo.',
      doneK: 'Brief recebido',
      doneH: 'Obrigado.',
      doneP: 'O Marcos vai analisar o seu brief e entrar em contato para começar o seu projeto.',
      doneBack: 'Voltar para a Miami Versum',
      saved: 'Salvo neste aparelho',
      clear: 'Recomeçar',
      clearConfirm: 'Apagar todas as respostas deste aparelho?',
      sentBy: 'Brief enviado por {n} em {d}',
      title: 'Brief'
    },
    es: {
      tag: 'Brief del proyecto',
      prepared: 'Preparado para {c}',
      h1: 'Empecemos tu proyecto.',
      lead: 'Unas preguntas para entender tu negocio antes de empezar. Responde lo que ya sabes. Lo que aún no, lo definimos juntos.',
      meta: 'Unos 5 minutos · Tus respuestas se guardan en este dispositivo hasta que envíes',
      req: 'Obligatorio',
      pick: 'Elige una o más',
      pickOne: 'Elige una',
      drop: 'Arrastra los archivos aquí o elígelos en tu dispositivo',
      dropSub: 'Logo, fotos, videos, referencias. Hasta 50 MB por archivo.',
      remove: 'Quitar',
      tooBig: '{n} supera los 50 MB. Envíalo como enlace.',
      tooMany: 'Hasta 20 archivos por brief.',
      send: 'Enviar brief',
      sending: 'Enviando…',
      uploading: 'Subiendo {i} de {n}…',
      privacy: 'Tus respuestas van directo a Marcos y son privadas.',
      missing: 'Completa los campos obligatorios.',
      badEmail: 'Revisa tu email.',
      failed: 'Algo salió mal al enviar. Tus respuestas siguen aquí. Inténtalo de nuevo.',
      doneK: 'Brief recibido',
      doneH: 'Gracias.',
      doneP: 'Marcos revisará tu brief y se pondrá en contacto para empezar tu proyecto.',
      doneBack: 'Volver a Miami Versum',
      saved: 'Guardado en este dispositivo',
      clear: 'Empezar de nuevo',
      clearConfirm: '¿Borrar todas las respuestas de este dispositivo?',
      sentBy: 'Brief enviado por {n} el {d}',
      title: 'Brief'
    }
  };

  // Os 6 serviços do site (miamiversum.com · Services). "type" = tipo da demanda no Desk.
  var SERVICES = [
    o('brand', 'Brand identity', 'Identidade visual', 'Identidad de marca'),
    o('website', 'Web design', 'Site', 'Sitio web'),
    o('social', 'Social & paid media', 'Redes sociais e anúncios', 'Redes sociales y anuncios'),
    o('video', 'AI video', 'Vídeo com IA', 'Video con IA'),
    o('imagery', 'AI imagery', 'Imagens com IA', 'Imágenes con IA'),
    o('avatar', 'AI avatars & voice', 'Avatares e voz com IA', 'Avatares y voz con IA')
  ];
  var TYPE_OF = { brand: 'design', website: 'website', social: 'content', video: 'content', imagery: 'design', avatar: 'ai_agent' };

  var SECTIONS = [
    { id: 'you', title: l('You', 'Você', 'Tú'), sub: l('Who we’ll be talking to.', 'Com quem vamos conversar.', 'Con quién vamos a hablar.'),
      fields: [
        { id: 'name', type: 'text', req: true, auto: 'name', label: l('Name', 'Nome', 'Nombre') },
        { id: 'email', type: 'email', req: true, auto: 'email', label: l('Email', 'Email', 'Email') },
        { id: 'company', type: 'text', req: true, auto: 'organization', label: l('Company', 'Empresa', 'Empresa') },
        { id: 'role', type: 'text', auto: 'organization-title', label: l('Role', 'Cargo', 'Cargo') },
        { id: 'phone', type: 'tel', auto: 'tel', label: l('WhatsApp or phone', 'WhatsApp ou telefone', 'WhatsApp o teléfono') },
        { id: 'site', type: 'text', auto: 'url', label: l('Current website or Instagram', 'Site ou Instagram atual', 'Sitio o Instagram actual'), ph: l('yourbusiness.com or @yourbusiness', 'seunegocio.com ou @seunegocio', 'tunegocio.com o @tunegocio') }
      ] },
    { id: 'need', title: l('What you need', 'O que você precisa', 'Lo que necesitas'), sub: l('Choose the services for this project.', 'Escolha os serviços deste projeto.', 'Elige los servicios de este proyecto.'),
      fields: [
        { id: 'services', type: 'chips', req: true, label: l('Services', 'Serviços', 'Servicios'), opts: SERVICES },
        { id: 'goal', type: 'textarea', label: l('What do you want to achieve with this project?', 'O que você quer alcançar com este projeto?', '¿Qué quieres lograr con este proyecto?'), ph: l('More clients, a stronger brand, launching a product…', 'Mais clientes, uma marca mais forte, lançar um produto…', 'Más clientes, una marca más fuerte, lanzar un producto…') }
      ] },
    { id: 'business', title: l('The business', 'O negócio', 'El negocio'), sub: l('What you do and for whom.', 'O que você faz e para quem.', 'Qué haces y para quién.'),
      fields: [
        { id: 'does', type: 'textarea', label: l('What does the company do?', 'O que a empresa faz?', '¿Qué hace la empresa?') },
        { id: 'sellsTo', type: 'textarea', label: l('Who do you sell to?', 'Para quem você vende?', '¿A quién le vendes?') },
        { id: 'area', type: 'text', label: l('City or region you serve', 'Cidade ou região que atende', 'Ciudad o región que atiendes') },
        { id: 'clientValue', type: 'radio', label: l('Roughly, what is one client worth to you?', 'Mais ou menos, quanto vale um cliente para você?', 'Más o menos, ¿cuánto vale un cliente para ti?'), opts: [
          o('lt500', 'Under $500', 'Até US$ 500', 'Menos de US$ 500'),
          o('500-2k', '$500 to $2,000', 'US$ 500 a 2.000', 'US$ 500 a 2.000'),
          o('2k-10k', '$2,000 to $10,000', 'US$ 2.000 a 10.000', 'US$ 2.000 a 10.000'),
          o('10k+', 'Over $10,000', 'Mais de US$ 10.000', 'Más de US$ 10.000'),
          o('unsure', 'Not sure', 'Não sei', 'No sé')
        ] }
      ] },
    { id: 'today', title: l('What exists today', 'O que já existe', 'Lo que ya existe'), sub: l('So we start from what you already have.', 'Para começar do que você já tem.', 'Para empezar con lo que ya tienes.'),
      fields: [
        { id: 'exists', type: 'chips', label: l('What do you already have?', 'O que você já tem?', '¿Qué ya tienes?'), opts: [
          o('site', 'Website', 'Site', 'Sitio web'),
          o('logo', 'Logo', 'Logo', 'Logo'),
          o('guide', 'Brand guide', 'Manual da marca', 'Manual de marca'),
          o('photos', 'Professional photos', 'Fotos profissionais', 'Fotos profesionales'),
          o('social', 'Social media', 'Redes sociais', 'Redes sociales'),
          o('nothing', 'Nothing yet', 'Nada ainda', 'Nada todavía')
        ] },
        { id: 'existsLinks', type: 'textarea', label: l('Links', 'Links', 'Enlaces'), ph: l('Website, Instagram, brand guide, photo folder…', 'Site, Instagram, manual da marca, pasta de fotos…', 'Sitio, Instagram, manual de marca, carpeta de fotos…') }
      ] },
    { id: 'brand', show: 'brand', title: l('Brand identity', 'Identidade visual', 'Identidad de marca'), sub: l('The brand you want to build.', 'A marca que você quer construir.', 'La marca que quieres construir.'),
      fields: [
        { id: 'brandNeed', type: 'chips', label: l('What do you need?', 'O que você precisa?', '¿Qué necesitas?'), opts: [
          o('logo', 'Logo', 'Logo', 'Logo'),
          o('identity', 'Full visual identity', 'Identidade visual completa', 'Identidad visual completa'),
          o('refresh', 'Refresh an existing brand', 'Renovar uma marca que já existe', 'Renovar una marca existente'),
          o('guide', 'Brand guide', 'Manual da marca', 'Manual de marca'),
          o('print', 'Packaging or print', 'Embalagem ou impressos', 'Empaque o impresos')
        ] },
        { id: 'brandName', type: 'radio', label: l('Is the name final?', 'O nome já está definido?', '¿El nombre ya está definido?'), opts: [
          o('yes', 'Yes', 'Sim', 'Sí'),
          o('no', 'Not yet', 'Ainda não', 'Todavía no')
        ] },
        { id: 'brandAdmire', type: 'textarea', label: l('Brands you admire, and why', 'Marcas que você admira e por quê', 'Marcas que admiras y por qué') }
      ] },
    { id: 'website', show: 'website', title: l('Web design', 'Site', 'Sitio web'), sub: l('What the site needs to do.', 'O que o site precisa fazer.', 'Qué necesita hacer el sitio.'),
      fields: [
        { id: 'action', type: 'radio', label: l('The one action a visitor should take', 'A única ação que o visitante deve tomar', 'La única acción que debe tomar el visitante'), opts: [
          o('call', 'Book a call', 'Agendar uma call', 'Agendar una llamada'),
          o('message', 'Send a message or WhatsApp', 'Mandar mensagem ou WhatsApp', 'Enviar mensaje o WhatsApp'),
          o('quote', 'Request a quote', 'Pedir orçamento', 'Pedir cotización'),
          o('buy', 'Buy online', 'Comprar online', 'Comprar en línea'),
          o('other', 'Other', 'Outra', 'Otra')
        ] },
        { id: 'actionOther', type: 'text', label: l('If other, which?', 'Se outra, qual?', 'Si otra, ¿cuál?') },
        { id: 'pages', type: 'textarea', label: l('Pages you need', 'Páginas que precisa', 'Páginas que necesitas'), ph: l('Home, About, Services, Contact…', 'Início, Sobre, Serviços, Contato…', 'Inicio, Nosotros, Servicios, Contacto…') },
        { id: 'languages', type: 'chips', label: l('Languages', 'Idiomas', 'Idiomas'), opts: [
          o('en', 'English', 'Inglês', 'Inglés'),
          o('pt', 'Portuguese', 'Português', 'Portugués'),
          o('es', 'Spanish', 'Espanhol', 'Español'),
          o('other', 'Other', 'Outro', 'Otro')
        ] },
        { id: 'domain', type: 'text', label: l('Domain', 'Domínio', 'Dominio'), ph: l('yourbusiness.com, or “not yet”', 'seunegocio.com, ou “ainda não”', 'tunegocio.com, o “todavía no”') },
        { id: 'content', type: 'chips', label: l('Content you already have', 'Conteúdo que você já tem', 'Contenido que ya tienes'), opts: [
          o('texts', 'Texts', 'Textos', 'Textos'),
          o('photos', 'Photos', 'Fotos', 'Fotos'),
          o('videos', 'Videos', 'Vídeos', 'Videos'),
          o('testimonials', 'Testimonials', 'Depoimentos', 'Testimonios'),
          o('nothing', 'Nothing yet', 'Nada ainda', 'Nada todavía')
        ] },
        { id: 'extras', type: 'chips', label: l('Extra features', 'Funções extras', 'Funciones extra'), opts: [
          o('booking', 'Booking', 'Agendamento', 'Reservas'),
          o('payment', 'Payments', 'Pagamento', 'Pagos'),
          o('chat', 'Chat', 'Chat', 'Chat'),
          o('form', 'Form', 'Formulário', 'Formulario'),
          o('integrations', 'Integrations', 'Integrações', 'Integraciones')
        ] }
      ] },
    { id: 'social', show: 'social', title: l('Social & paid media', 'Redes sociais e anúncios', 'Redes sociales y anuncios'), sub: l('Where your brand shows up.', 'Onde a sua marca aparece.', 'Dónde aparece tu marca.'),
      fields: [
        { id: 'socialNets', type: 'chips', label: l('Platforms', 'Plataformas', 'Plataformas'), opts: [
          o('instagram', 'Instagram'), o('tiktok', 'TikTok'), o('facebook', 'Facebook'), o('linkedin', 'LinkedIn'), o('youtube', 'YouTube'),
          o('google', 'Google Ads', 'Google Ads', 'Google Ads')
        ] },
        { id: 'socialWork', type: 'chips', label: l('What should we do?', 'O que a gente deve fazer?', '¿Qué debemos hacer?'), opts: [
          o('content', 'Create content', 'Criar conteúdo', 'Crear contenido'),
          o('manage', 'Manage the profiles', 'Cuidar dos perfis', 'Gestionar los perfiles'),
          o('ads', 'Run paid ads', 'Fazer anúncios pagos', 'Hacer anuncios pagados')
        ] },
        { id: 'socialGoal', type: 'radio', label: l('Main goal', 'Objetivo principal', 'Objetivo principal'), opts: [
          o('awareness', 'Get known', 'Ser conhecido', 'Darse a conocer'),
          o('leads', 'Get messages and leads', 'Receber mensagens e contatos', 'Recibir mensajes y contactos'),
          o('sales', 'Sell more', 'Vender mais', 'Vender más'),
          o('unsure', 'Not sure', 'Não sei', 'No sé')
        ] }
      ] },
    { id: 'video', show: 'video', title: l('AI video', 'Vídeo com IA', 'Video con IA'), sub: l('The video you have in mind.', 'O vídeo que você tem em mente.', 'El video que tienes en mente.'),
      fields: [
        { id: 'videoType', type: 'chips', label: l('Type of video', 'Tipo de vídeo', 'Tipo de video'), opts: [
          o('ad', 'Ad', 'Anúncio', 'Anuncio'),
          o('reels', 'Reels or short videos', 'Reels ou vídeos curtos', 'Reels o videos cortos'),
          o('product', 'Product video', 'Vídeo de produto', 'Video de producto'),
          o('brand', 'Brand film', 'Filme da marca', 'Película de marca'),
          o('explainer', 'Explainer', 'Explicativo', 'Explicativo')
        ] },
        { id: 'videoWhere', type: 'chips', label: l('Where it will run', 'Onde vai passar', 'Dónde se va a ver'), opts: [
          o('social', 'Social media', 'Redes sociais', 'Redes sociales'),
          o('youtube', 'YouTube'),
          o('website', 'Website', 'Site', 'Sitio web'),
          o('screens', 'Events or screens', 'Eventos ou telas', 'Eventos o pantallas')
        ] },
        { id: 'videoIdea', type: 'textarea', label: l('Describe the idea', 'Descreva a ideia', 'Describe la idea'), ph: l('What it shows, the feeling, the message…', 'O que mostra, o clima, a mensagem…', 'Qué muestra, el ambiente, el mensaje…') }
      ] },
    { id: 'imagery', show: 'imagery', title: l('AI imagery', 'Imagens com IA', 'Imágenes con IA'), sub: l('The images you need.', 'As imagens que você precisa.', 'Las imágenes que necesitas.'),
      fields: [
        { id: 'imgUse', type: 'chips', label: l('What they are for', 'Para que são', 'Para qué son'), opts: [
          o('product', 'Product photos', 'Fotos de produto', 'Fotos de producto'),
          o('campaign', 'Campaigns and ads', 'Campanhas e anúncios', 'Campañas y anuncios'),
          o('social', 'Social media', 'Redes sociais', 'Redes sociales'),
          o('website', 'Website', 'Site', 'Sitio web'),
          o('print', 'Print', 'Impressos', 'Impresos')
        ] },
        { id: 'imgIdea', type: 'textarea', label: l('What should the images show?', 'O que as imagens devem mostrar?', '¿Qué deben mostrar las imágenes?') }
      ] },
    { id: 'avatar', show: 'avatar', title: l('AI avatars & voice', 'Avatares e voz com IA', 'Avatares y voz con IA'), sub: l('Your brand’s digital face and voice.', 'O rosto e a voz digitais da sua marca.', 'La cara y la voz digitales de tu marca.'),
      fields: [
        { id: 'avatarType', type: 'chips', label: l('What do you want?', 'O que você quer?', '¿Qué quieres?'), opts: [
          o('presenter', 'Avatar for videos', 'Avatar para vídeos', 'Avatar para videos'),
          o('agent', 'Voice or chat agent that talks to clients', 'Agente de voz ou chat que conversa com clientes', 'Agente de voz o chat que habla con clientes'),
          o('character', 'Brand character or influencer', 'Personagem ou influenciador da marca', 'Personaje o influencer de la marca')
        ] },
        { id: 'avatarLangs', type: 'chips', label: l('Languages', 'Idiomas', 'Idiomas'), opts: [
          o('en', 'English', 'Inglês', 'Inglés'),
          o('pt', 'Portuguese', 'Português', 'Portugués'),
          o('es', 'Spanish', 'Espanhol', 'Español'),
          o('other', 'Other', 'Outro', 'Otro')
        ] },
        { id: 'avatarDoes', type: 'textarea', label: l('What should it do or say?', 'O que ele deve fazer ou falar?', '¿Qué debe hacer o decir?') }
      ] },
    { id: 'look', title: l('Look & feel', 'Visual', 'Estilo'), sub: l('How the brand should feel.', 'Como a marca deve ser percebida.', 'Cómo debe sentirse la marca.'),
      fields: [
        { id: 'words', type: 'text', label: l('Three words the brand should convey', 'Três palavras que a marca deve transmitir', 'Tres palabras que la marca debe transmitir'), ph: l('e.g. warm, premium, local', 'ex.: acolhedora, premium, local', 'p. ej. cálida, premium, local') },
        { id: 'avoidColors', type: 'text', label: l('Colors to avoid', 'Cores a evitar', 'Colores a evitar') },
        { id: 'refs', type: 'textarea', label: l('References, and what you like about each', 'Referências e o que você gosta em cada uma', 'Referencias y qué te gusta de cada una'), ph: l('site.com: the clean layout\n@profile: the videos', 'site.com: o layout limpo\n@perfil: os vídeos', 'sitio.com: el diseño limpio\n@perfil: los videos') }
      ] },
    { id: 'files', title: l('Files', 'Arquivos', 'Archivos'), sub: l('Logo, photos and references.', 'Logo, fotos e referências.', 'Logo, fotos y referencias.'),
      fields: [
        { id: 'files', type: 'files', label: l('Upload', 'Enviar arquivos', 'Subir archivos') },
        { id: 'driveLink', type: 'text', label: l('Or a Google Drive, Dropbox or WeTransfer link', 'Ou um link do Google Drive, Dropbox ou WeTransfer', 'O un enlace de Google Drive, Dropbox o WeTransfer'), ph: l('https://', 'https://', 'https://') }
      ] }
  ];

  window.BRIEF = { UI: UI, SECTIONS: SECTIONS, SERVICES: SERVICES, TYPE_OF: TYPE_OF };
})();
