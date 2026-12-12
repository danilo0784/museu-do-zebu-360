/**
 * Dados da visita virtual: ambientes, ligações entre eles e pontos de informação.
 *
 * Coordenadas em graus, no sistema do Photo Sphere Viewer:
 *   yaw   = direção horizontal (0 = centro da foto, positivo para a direita, -180..180)
 *   pitch = altura (0 = horizonte, positivo para cima, -90..90)
 *
 * Para ajustar uma seta ou um ponto, abra o site com ?editar=1 no endereço:
 * cada clique na foto mostra e copia o yaw/pitch daquele ponto.
 *
 * map.x / map.y = posição do ambiente na planta esquemática (viewBox 0 0 360 260).
 */

export const SCENES = [
  {
    id: '01-portico',
    name: 'Pórtico do Parque Fernando Costa',
    area: 'Área externa',
    description:
      'Entrada principal do Parque Fernando Costa, em Uberaba (MG), sede da ABCZ e palco da ExpoZebu. É aqui que começa a visita.',
    start: { yaw: 0, pitch: 2 },
    map: { x: 38, y: 226 },
    links: [{ to: '02-placa', yaw: 0, pitch: -14 }],
    markers: [
      {
        id: 'portico',
        yaw: 0,
        pitch: 12,
        title: 'Parque Fernando Costa',
        text:
          'O Museu do Zebu e a ABCZ consideram o espaço físico do Parque Fernando Costa um verdadeiro “Museu a Céu Aberto”, marcado por edificações dos anos 1940 e por monumentos emblemáticos da pecuária brasileira.',
      },
    ],
  },
  {
    id: '02-placa',
    name: 'Acesso ao Museu',
    area: 'Área externa',
    description: 'Já dentro do parque, a sinalização indica o caminho até o Museu do Zebu.',
    start: { yaw: 120, pitch: 0 },
    map: { x: 38, y: 158 },
    links: [
      { to: '01-portico', yaw: 45, pitch: -10 },
      { to: '03-fachada', yaw: 160, pitch: -10 },
    ],
    markers: [
      {
        id: 'placa',
        yaw: 150,
        pitch: 3,
        title: 'MuZe – Museu do Zebu',
        text: 'Sinalização de acesso ao Museu do Zebu Edílson Lamartine Mendes, mantido pela Associação Brasileira dos Criadores de Zebu (ABCZ).',
      },
    ],
  },
  {
    id: '03-fachada',
    name: 'Fachada do Museu',
    area: 'Área externa',
    description: 'O prédio do Museu do Zebu Edílson Lamartine Mendes, aberto ao público em 2 de maio de 1984, durante a 50ª ExpoZebu.',
    start: { yaw: 0, pitch: 4 },
    map: { x: 56, y: 92 },
    links: [
      { to: '02-placa', yaw: -150, pitch: -10 },
      { to: '04-recepcao', yaw: 0, pitch: -10 },
    ],
    markers: [
      {
        id: 'fachada',
        yaw: -10,
        pitch: 14,
        title: 'Museu do Zebu Edílson Lamartine Mendes',
        text:
          'O nome homenageia o criador Edílson Lamartine Mendes, ex-presidente da antiga Sociedade Rural do Triângulo Mineiro, antecessora da ABCZ. A organização do museu começou em 19 de dezembro de 1983.',
      },
    ],
  },
  {
    id: '04-recepcao',
    name: 'Recepção',
    area: 'Museu',
    description: 'A recepção apresenta o painel “A Jornada Épica do Zebu no Brasil”, que abre o percurso da exposição.',
    start: { yaw: 0, pitch: 5 },
    map: { x: 122, y: 74 },
    links: [
      { to: '03-fachada', yaw: 180, pitch: -10 },
      { to: '05-base-genetica', yaw: -105, pitch: -12 },
    ],
    markers: [
      {
        id: 'jornada',
        yaw: 2,
        pitch: 24,
        title: 'A Jornada Épica do Zebu no Brasil',
        text: 'Painel com uma linha do tempo de 1800 aos dias atuais e um mapa-múndi com as rotas de chegada do gado zebu ao Brasil.',
      },
    ],
  },
  {
    id: '05-base-genetica',
    name: 'O Início da Base Genética',
    area: 'Museu',
    description: '“O início da base genética zebuína no Brasil – 1889”: documentos, fotografias e objetos dos primeiros tempos do zebu no país.',
    start: { yaw: 30, pitch: 4 },
    map: { x: 184, y: 74 },
    links: [
      { to: '04-recepcao', yaw: -100, pitch: -12 },
      { to: '06-visionarios', yaw: -172, pitch: -10 },
    ],
    markers: [
      {
        id: 'base-genetica',
        yaw: 72,
        pitch: 18,
        title: 'O início da base genética zebuína no Brasil',
        text: 'A sala reúne registros do Brasil Império, das fazendas fluminenses e do café, e das primeiras criações de zebu em Uberaba.',
      },
    ],
  },
  {
    id: '06-visionarios',
    name: 'Os Visionários',
    area: 'Museu',
    description: '“Os Visionários da Pecuária Zebuína”: os pioneiros que acreditaram no zebu, em painéis com jornais, documentos e fotografias.',
    start: { yaw: 50, pitch: 2 },
    map: { x: 248, y: 74 },
    links: [
      { to: '05-base-genetica', yaw: -25, pitch: -10 },
      { to: '07-linha-do-tempo-1', yaw: 150, pitch: -10 },
    ],
    markers: [
      {
        id: 'visionarios',
        yaw: 58,
        pitch: 14,
        title: 'Os Visionários da Pecuária Zebuína',
        text: 'Painéis iluminados reúnem recortes de jornais, documentos e fotografias dos criadores que apostaram no zebu.',
      },
      {
        id: 'vitrine-publicacoes',
        yaw: 22,
        pitch: -28,
        title: 'Vitrine de publicações',
        text: 'Livros e publicações sobre a história da ABCZ e da pecuária zebuína.',
      },
    ],
  },
  {
    id: '07-linha-do-tempo-1',
    name: 'Linha do Tempo · 1',
    area: 'Museu',
    description: '“Linha do Tempo da Pecuária Zebuína no Brasil”: a evolução da pecuária contada década a década, de 1826 aos dias atuais.',
    start: { yaw: -20, pitch: 4 },
    map: { x: 302, y: 58 },
    links: [
      { to: '06-visionarios', yaw: -150, pitch: -10 },
      { to: '07-linha-do-tempo-2', yaw: 125, pitch: -14 },
    ],
    markers: [
      {
        id: 'linha-do-tempo',
        yaw: -15,
        pitch: 16,
        title: 'Linha do Tempo da Pecuária Zebuína no Brasil',
        text: 'Painéis organizados por década, desde o primeiro registro de entrada de gado zebu (1826) até o presente.',
      },
      {
        id: 'maquete-torre',
        yaw: 96,
        pitch: -12,
        title: 'Maquete',
        text: 'Maquete histórica exposta em vitrine, ao lado dos painéis da linha do tempo.',
      },
    ],
  },
  {
    id: '07-linha-do-tempo-2',
    name: 'Linha do Tempo · 2',
    area: 'Museu',
    description: 'A segunda parte da linha do tempo, com as décadas de 1970 em diante, troféus e maquetes.',
    start: { yaw: -30, pitch: 4 },
    map: { x: 330, y: 104 },
    links: [
      { to: '07-linha-do-tempo-1', yaw: 115, pitch: -12 },
      { to: '08-mascates', yaw: -150, pitch: -10 },
    ],
    markers: [
      {
        id: 'decada-1970',
        yaw: -76,
        pitch: 6,
        title: 'Década de 1970',
        text: 'Período de grande expansão da pecuária zebuína pelo país, apresentado no painel da década.',
      },
      {
        id: 'trofeu',
        yaw: 70,
        pitch: 4,
        title: 'Troféu',
        text: 'Troféu em exposição na sala da Linha do Tempo.',
      },
    ],
  },
  {
    id: '08-mascates',
    name: 'Os Mascates',
    area: 'Museu',
    description: '“Os Mascates”: malas, baús, armas, utensílios e selaria ligados ao comércio itinerante.',
    start: { yaw: -10, pitch: 2 },
    map: { x: 314, y: 192 },
    links: [
      { to: '07-linha-do-tempo-2', yaw: -100, pitch: -10 },
      { to: '09-dono-do-olho-1', yaw: 75, pitch: -10 },
    ],
    markers: [
      {
        id: 'mascates',
        yaw: -10,
        pitch: 13,
        title: 'Os Mascates',
        text: 'Objetos ligados ao comércio itinerante que percorria o interior: malas, baús, armas e utensílios.',
      },
      {
        id: 'selaria',
        yaw: 41,
        pitch: -18,
        title: 'Selaria',
        text: 'Sela e arreios usados nas lides do campo.',
      },
    ],
  },
  {
    id: '09-dono-do-olho-1',
    name: 'O Dono do Olho · 1',
    area: 'Museu',
    description: '“O Dono do Olho”: a arte de avaliar o gado com o olhar, ao lado da mostra “A Força do Zebu no Brasil”.',
    start: { yaw: 0, pitch: 2 },
    map: { x: 262, y: 194 },
    links: [
      { to: '08-mascates', yaw: 122, pitch: -10 },
      { to: '09-dono-do-olho-2', yaw: -38, pitch: -12 },
    ],
    markers: [
      {
        id: 'dono-do-olho',
        yaw: 13,
        pitch: 10,
        title: 'O Dono do Olho',
        text: 'Painel dedicado aos selecionadores que, com o olho treinado, escolhiam os melhores animais.',
      },
      {
        id: 'forca-zebu',
        yaw: -142,
        pitch: 6,
        title: 'A Força do Zebu no Brasil',
        text: 'Mapa do Brasil que mostra a presença do zebu nas diferentes regiões do país.',
      },
    ],
  },
  {
    id: '09-dono-do-olho-2',
    name: 'O Dono do Olho · 2',
    area: 'Museu',
    description: 'Galeria das raças zebuínas, com ilustrações de Brahman, Cangaian, Indubrasil, Gir, Guzerá e Nelore, entre outras.',
    start: { yaw: 15, pitch: 2 },
    map: { x: 222, y: 210 },
    links: [
      { to: '09-dono-do-olho-1', yaw: -165, pitch: -10 },
      { to: '09-dono-do-olho-3', yaw: 85, pitch: -10 },
    ],
    markers: [
      {
        id: 'racas',
        yaw: 22,
        pitch: 8,
        title: 'Raças zebuínas',
        text: 'Ilustrações das raças zebuínas criadas no Brasil: Brahman, Cangaian, Indubrasil, Gir, Guzerá, Nelore, entre outras.',
      },
    ],
  },
  {
    id: '09-dono-do-olho-3',
    name: 'O Dono do Olho · 3',
    area: 'Museu',
    description: 'Mostra dedicada a Dona Olinda, com troféus, salvas e premiações.',
    start: { yaw: 0, pitch: 2 },
    map: { x: 186, y: 184 },
    links: [
      { to: '09-dono-do-olho-2', yaw: 95, pitch: -10 },
      { to: '10-geoparque-1', yaw: -52, pitch: -8 },
    ],
    markers: [
      {
        id: 'dona-olinda',
        yaw: -2,
        pitch: 9,
        title: 'Dona Olinda',
        text: 'Conjunto de troféus, salvas e premiações expostos em homenagem a Dona Olinda.',
      },
    ],
  },
  {
    id: '10-geoparque-1',
    name: 'Geoparque · 1',
    area: 'Museu',
    description: 'Sala do Geoparque Uberaba, com os tipos de solo da região e o espaço dedicado a Chico Xavier.',
    start: { yaw: 0, pitch: 2 },
    map: { x: 140, y: 192 },
    links: [
      { to: '09-dono-do-olho-3', yaw: 115, pitch: -10 },
      { to: '10-geoparque-2', yaw: 4, pitch: -16 },
    ],
    markers: [
      {
        id: 'tipos-de-solo',
        yaw: -58,
        pitch: 14,
        title: 'Os tipos de solo',
        text: 'Amostras e objetos que mostram os tipos de solo da região e sua relação com a produção agropecuária.',
      },
      {
        id: 'chico-xavier',
        yaw: 46,
        pitch: 9,
        title: 'Chico Xavier',
        text: 'Espaço com objetos pessoais, roupas e documentos de Chico Xavier, que viveu em Uberaba.',
      },
    ],
  },
  {
    id: '10-geoparque-2',
    name: 'Geoparque · 2',
    area: 'Museu',
    description: '“Geoparque Uberaba – Terra de Gigantes”: rochas, solos e a história geológica da região.',
    start: { yaw: -110, pitch: 4 },
    map: { x: 110, y: 218 },
    links: [{ to: '10-geoparque-1', yaw: 45, pitch: -14 }],
    markers: [
      {
        id: 'geoparque',
        yaw: -138,
        pitch: 16,
        title: 'Geoparque Uberaba – Terra de Gigantes',
        text: 'Painel sobre o Geoparque Uberaba, com o globo terrestre e vitrines com amostras de rochas e solos da região.',
      },
    ],
  },
];

/** Níveis de resolução gerados por tools/gerar-tiles.sh (tiles de 500 px). */
export const TILE_LEVELS = [
  { width: 2000, cols: 4, rows: 2 },
  { width: 4000, cols: 8, rows: 4 },
  { width: 8000, cols: 16, rows: 8 },
];
