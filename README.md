# Museu do Zebu – Visita Virtual 360°

Visita virtual 360° ao Museu do Zebu Edílson Lamartine Mendes (Parque Fernando Costa, Uberaba – MG),
com o mesmo layout da página do museu no site da ABCZ.

Site estático: HTML, CSS e JavaScript puros, sem build. Roda direto no GitHub Pages.

## O que tem

- **14 ambientes em 360°**, da entrada do parque ao Geoparque, em resolução máxima de 8000×4000 px.
- **Carregamento progressivo em tiles**: abre rápido em baixa resolução e carrega a nitidez máxima
  conforme o zoom, nos níveis 2000, 4000 e 8000 px.
- **Setas no chão**, no estilo Street View, ligando cada ambiente aos vizinhos, além dos botões
  anterior/próximo. A seta para o **próximo** ambiente da visita é vermelha, maior e pulsa; a de
  **voltar** é cinza e discreta. Cada seta mostra no chão o nome do destino e, ao passar o mouse,
  uma prévia com foto; o destino também pisca no mapa.
- **Zoom**: pinça ou duplo toque no celular; no computador, duplo clique no ponto, botões +/− da barra inferior
  ou a roda do mouse (liberada depois de clicar na foto, para não prender a rolagem da
  página; em tela cheia fica sempre liberada). Com muito zoom as setas do chão somem.
- **Transição de "caminhada"**: a câmera gira até a seta pelo lado mais curto, avança e a foto
  seguinte surge por esmaecimento já virada para a direção do deslocamento (o oposto da seta de
  volta). Para isso funcionar, cada par de ambientes vizinhos precisa ter as duas setas (ida e
  volta) cadastradas em `js/tour-data.js`. Os tempos ficam em `TRANSITION`, no `js/app.js`.
- **Pontos de informação (ⓘ)** nas peças e nos painéis, que abrem um cartão compacto sobre a foto (fecha no ×, tocando na foto ou com Esc).
- **Mapa do percurso**: planta esquemática clicável (ícone no canto superior direito; começa fechada) que destaca o
  ambiente atual e os já visitados.
- **Galeria de miniaturas** dentro do visualizador e grade de ambientes na página.
- **Giroscópio** no celular e **modo VR** para óculos tipo cardboard.
- **Tela cheia**, teclado, link direto para cada ambiente (por exemplo `.../#06-visionarios`) e layout
  responsivo.

## Rodar localmente

Os módulos JavaScript não abrem via `file://`, então é preciso um servidor local:

```bash
cd museu-do-zebu-360
python3 -m http.server 8000
# abrir http://localhost:8000
```

## Publicar no GitHub Pages

```bash
cd museu-do-zebu-360
git init -b main
git add .
git commit -m "Visita virtual 360° do Museu do Zebu"
git remote add origin git@github.com:<usuario>/museu-do-zebu-360.git
git push -u origin main
```

No GitHub, abra **Settings → Pages → Source: Deploy from a branch → main / (root)**. Em 1 ou 2
minutos o site fica no ar em `https://<usuario>.github.io/museu-do-zebu-360/`.

O repositório tem cerca de 130 MB, e nenhum arquivo passa de 1 MB. Isso fica dentro dos limites do
GitHub (100 MB por arquivo, 1 GB recomendado por repositório). Pages exige repositório público no
plano gratuito.

## Estrutura

```
index.html              página (layout ABCZ + visualizador)
css/style.css           identidade visual e tema do visualizador
js/tour-data.js         ambientes, setas, pontos de informação e posições no mapa
js/app.js               montagem do tour (Photo Sphere Viewer)
js/page.js              menu mobile e botão voltar ao topo
panoramas/<ambiente>/   base.jpg, thumb.jpg e tiles/{0,1,2}/<col>_<lin>.jpg
assets/                 logo, bandeira, fontes e imagem de compartilhamento
vendor/                 three.js e Photo Sphere Viewer (cópias locais, sem CDN)
tools/gerar-tiles.sh    gera os tiles a partir dos JPEG master
```

## Ajustar setas e pontos de informação

1. Abra o site com `?editar=1` no endereço, por exemplo `http://localhost:8000/?editar=1#04-recepcao`.
2. Clique no ponto da foto onde quer a seta ou o ⓘ. O `{ yaw, pitch }` aparece na tela e é copiado.
3. Cole o valor no ambiente correspondente em `js/tour-data.js` (`links` para setas, `markers` para
   pontos de informação).

> **Os textos dos pontos de informação são exemplos.** Foram escritos a partir do que aparece nas
> fotos e do texto institucional do site da ABCZ. Antes de publicar de verdade, eles precisam ser
> revisados ou substituídos pelos textos oficiais do museu.

O mapa do percurso é **esquemático**: mostra a ordem da visita, não a planta real do prédio. Para usar
a planta oficial, troque o desenho em `buildMapSvg()` (`js/app.js`) e as coordenadas `map` de cada
ambiente.

## Regenerar as imagens

Os originais são TIFF de 16 bits, 8000×4000 (~480 MB cada), e ficam **fora** do repositório, em
`../museu-do-zebu-360-fontes/`:

```bash
# 1. TIFF -> JPEG master de 8 bits (a página [0] é a imagem final achatada)
cd ../museu-do-zebu-360-fontes
mkdir -p master
for f in tif/*.tif; do
  n=$(basename "$f" .tif | sed 's/ PSD$//')
  convert "$f[0]" -depth 8 -strip -quality 95 -sampling-factor 4:4:4 "master/$n.jpg"
done

# 2. master -> tiles (requer ImageMagick)
cd ../museu-do-zebu-360
tools/gerar-tiles.sh ../museu-do-zebu-360-fontes/master
```

Para incluir um ambiente novo: acrescente o nome do arquivo em `IDS` no script, gere os tiles e
adicione o ambiente em `js/tour-data.js` e na grade de `index.html`.

## Créditos e licenças

- [Photo Sphere Viewer](https://photo-sphere-viewer.js.org/) 5.15, licença MIT
- [three.js](https://threejs.org/) r185, licença MIT
- [Public Sans](https://public-sans.digital.gov/), SIL Open Font License
- Marca, textos institucionais e fotografias: ABCZ / Museu do Zebu
