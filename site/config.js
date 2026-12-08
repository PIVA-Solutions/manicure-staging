/* Dez Pontas: negócio FICTÍCIO, demonstração do PIVA Serviços. Nome, textos e preços são inventados. */
window.SITE = {
  dominio: "manicure-demo.pivasolutions.com.br",
  origem: "ficticio",
  indexar: false,
  demonstracao: "Demonstração do PIVA Serviços: este negócio, os textos e os preços são fictícios.",
  estrutura: "classica",
  ornamento: "assets/esmaltes.js",

  negocio: { nome: "Dez Pontas", tipo: "", ano: 2026 }, // sem dados estruturados: o negócio não existe
  pagina: {
    titulo: "Dez Pontas | Demonstração do PIVA Serviços para manicure", corTema: "#E9EFF1",
    descricao: "Site de demonstração da PIVA Solutions para manicures e esmalterias. Negócio, textos e preços fictícios.",
    imagem: { src: "assets/compartilhar.png", largura: 1200, altura: 630, alt: "Dez unhas pintadas de vermelho cereja" },
    fontes: ["assets/fontes/mulish.woff2"]
  },
  marca: { favicon: "assets/favicon.svg" },

  whatsapp: "5511912418550", // número da PIVA: nenhuma demonstração manda visitante para terceiros
  instagram: "",
  mensagens: {
    pedido: "Olá, PIVA! Estou testando a demonstração do PIVA Serviços para manicure. Este é um pedido de teste.",
    duvida: "Olá, PIVA! Vi a demonstração do PIVA Serviços para manicure e quero saber mais.", botaoDuvida: "Falar com a PIVA no WhatsApp"
  },
  endereco: null,
  horario: { confirmado: false, texto: "Terça a sábado, das 9h às 19h", schema: [] },
  pagamento: "PIX, dinheiro, débito e crédito",
  comodidades: "Wi-fi e café",
  profissionais: [],

  acao: { agenda: "Agendar online", pedido: "Pedir horário" },
  secoes: [
    { tipo: "abertura", titulo: "Dez unhas, uma cor.\nQual vai ser?", texto: "Escolha o esmalte e veja nas unhas. Depois é só montar o pedido e enviar pelo WhatsApp.", arte: true },
    { tipo: "servicos", menu: "Serviços e valores", titulo: "Serviços e valores", texto: "Adicione o que você quer fazer e envie o pedido pelo WhatsApp. O horário é combinado na conversa." },
    { tipo: "como", ancora: "como-funciona", menu: "Como funciona", titulo: "Como funciona", passos: [
      { titulo: "Escolha os serviços", texto: "Vá adicionando e veja o subtotal do que já tem preço." },
      { titulo: "Conte quando fica melhor", texto: "Marque manhã, tarde ou noite e escreva os dias que você prefere." },
      { titulo: "Combine na conversa", texto: "A confirmação de horário e valores é feita no WhatsApp. Nesta demonstração, quem recebe é a PIVA." }
    ] },
    { tipo: "faq", ancora: "duvidas", menu: "Dúvidas", titulo: "Antes de vir", texto: "Respostas de exemplo. No site de verdade, quem escreve é a profissional.", perguntas: [
      ["Preciso tirar o esmalte antes?", "Não precisa. A remoção do esmalte comum já faz parte da manicure. Para tirar alongamento ou esmalte em gel, inclua a remoção no pedido."],
      ["Posso levar o meu esmalte?", "Pode. Se quiser uma cor que não está na mesa, traga o vidrinho."],
      ["E se eu precisar remarcar?", "Avise pela conversa assim que souber, e vocês combinam outro horário."]
    ] },
    { tipo: "local", ancora: "horario", menu: "Horário", titulo: "Quando funciona", texto: "Horário de exemplo. Como o negócio é fictício, não há endereço. No site de um cliente, aqui entram o endereço e o botão Como chegar.", avisos: ["Somente com hora marcada"] }
  ],
  modulos: { agenda: { ativo: false, base: "https://agenda.pivasolutions.com.br/v1", empresa: "manicure-demo" } },

  catalogo: { destaques: "Para começar", recolher: false },
  categorias: [
    { id: "maos-pes", nome: "Mãos e pés", texto: "Cutícula, lixa e esmalte comum." },
    { id: "gel", nome: "Gel e alongamento", texto: "Para quem quer passar mais tempo sem retocar." },
    { id: "arte", nome: "Desenhos e cuidados", texto: "Para completar o que você já escolheu." }
  ],
  servicos: [
    { codigo: "manicure", categoria: "maos-pes", nome: "Manicure", duracao: 45, preco: 40, destaque: true },
    { codigo: "pedicure", categoria: "maos-pes", nome: "Pedicure", duracao: 50, preco: 45 },
    { codigo: "manicure-e-pedicure", categoria: "maos-pes", nome: "Manicure e pedicure", duracao: 90, preco: 78, destaque: true, descricao: "Os dois na mesma visita" },
    { codigo: "troca-de-esmalte", categoria: "maos-pes", nome: "Troca de esmalte", duracao: 20, preco: 20 },
    { codigo: "esmaltacao-em-gel", categoria: "gel", nome: "Esmaltação em gel", duracao: 60, preco: 75, destaque: true },
    { codigo: "alongamento", categoria: "gel", nome: "Alongamento", duracao: 150, preco: 160, aPartir: true, descricao: "O valor muda com o comprimento" },
    { codigo: "manutencao", categoria: "gel", nome: "Manutenção do alongamento", duracao: 90, preco: 95 },
    { codigo: "remocao", categoria: "gel", nome: "Remoção de gel ou alongamento", duracao: 40, preco: 35 },
    { codigo: "francesinha", categoria: "arte", nome: "Francesinha", duracao: 15, preco: 15 },
    { codigo: "desenho-a-mao", categoria: "arte", nome: "Desenho à mão livre", duracao: null, preco: null, descricao: "Mande a referência na conversa" },
    { codigo: "hidratacao-das-maos", categoria: "arte", nome: "Hidratação das mãos", duracao: 20, preco: 30 }
  ]
};
