/* Miami Versum · Brief do site · perguntas e textos (EN/PT/ES)
   Baseado no brief da Miami iX (miamiix.one/brief), enxuto e só para site (~5 minutos).
   O "id" de cada campo é a chave gravada no banco: não renomeie um id que já tenha respostas. */
(function () {
  function o(v, en, pt, es) { return { v: v, en: en, pt: pt || en, es: es || pt || en }; }
  function l(en, pt, es) { return { en: en, pt: pt, es: es }; }

  var UI = {
    en: {
      tag: 'Website brief',
      prepared: 'Prepared for {c}',
      h1: 'Let’s build your website.',
      lead: 'A few questions so we understand your business before we start building. Answer what you know. What you don’t, we define together.',
      meta: 'About 5 minutes · Your answers are kept on this device until you send',
      req: 'Required',
      pick: 'Choose one or more',
      pickOne: 'Choose one',
      drop: 'Drop files here or choose from your device',
      dropSub: 'Logo, photos, screenshots of references. Up to 50 MB per file.',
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
      title: 'Brief · Website'
    },
    pt: {
      tag: 'Brief do site',
      prepared: 'Preparado para {c}',
      h1: 'Vamos construir o seu site.',
      lead: 'Algumas perguntas para a gente entender o seu negócio antes de começar a construir. Responda o que você já sabe. O que ainda não sabe, a gente define junto.',
      meta: 'Cerca de 5 minutos · Suas respostas ficam salvas neste aparelho até você enviar',
      req: 'Obrigatório',
      pick: 'Escolha uma ou mais',
      pickOne: 'Escolha uma',
      drop: 'Arraste os arquivos aqui ou escolha no seu aparelho',
      dropSub: 'Logo, fotos, prints de referências. Até 50 MB por arquivo.',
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
      title: 'Brief · Site'
    },
    es: {
      tag: 'Brief del sitio',
      prepared: 'Preparado para {c}',
      h1: 'Construyamos tu sitio web.',
      lead: 'Unas preguntas para entender tu negocio antes de empezar a construir. Responde lo que ya sabes. Lo que aún no, lo definimos juntos.',
      meta: 'Unos 5 minutos · Tus respuestas se guardan en este dispositivo hasta que envíes',
      req: 'Obligatorio',
      pick: 'Elige una o más',
      pickOne: 'Elige una',
      drop: 'Arrastra los archivos aquí o elígelos en tu dispositivo',
      dropSub: 'Logo, fotos, capturas de referencias. Hasta 50 MB por archivo.',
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
      title: 'Brief · Sitio web'
    }
  };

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
    { id: 'website', title: l('Website', 'Site', 'Sitio web'), sub: l('What the site needs to do.', 'O que o site precisa fazer.', 'Qué necesita hacer el sitio.'),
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
    { id: 'look', title: l('Look & feel', 'Visual', 'Estilo'), sub: l('How the brand should feel.', 'Como a marca deve ser percebida.', 'Cómo debe sentirse la marca.'),
      fields: [
        { id: 'words', type: 'text', label: l('Three words the brand should convey', 'Três palavras que a marca deve transmitir', 'Tres palabras que la marca debe transmitir'), ph: l('e.g. warm, premium, local', 'ex.: acolhedora, premium, local', 'p. ej. cálida, premium, local') },
        { id: 'avoidColors', type: 'text', label: l('Colors to avoid', 'Cores a evitar', 'Colores a evitar') },
        { id: 'refs', type: 'textarea', label: l('Reference sites, and what you like about each', 'Sites de referência e o que você gosta em cada um', 'Sitios de referencia y qué te gusta de cada uno'), ph: l('site.com: the clean layout\nsite2.com: the photos', 'site.com: o layout limpo\nsite2.com: as fotos', 'sitio.com: el diseño limpio\nsitio2.com: las fotos') }
      ] },
    { id: 'files', title: l('Files', 'Arquivos', 'Archivos'), sub: l('Logo, photos and references.', 'Logo, fotos e referências.', 'Logo, fotos y referencias.'),
      fields: [
        { id: 'files', type: 'files', label: l('Upload', 'Enviar arquivos', 'Subir archivos') },
        { id: 'driveLink', type: 'text', label: l('Or a Google Drive, Dropbox or WeTransfer link', 'Ou um link do Google Drive, Dropbox ou WeTransfer', 'O un enlace de Google Drive, Dropbox o WeTransfer'), ph: l('https://', 'https://', 'https://') }
      ] }
  ];

  window.BRIEF = { UI: UI, SECTIONS: SECTIONS };
})();
