import { Viewer } from '@photo-sphere-viewer/core';
import { EquirectangularTilesAdapter } from '@photo-sphere-viewer/equirectangular-tiles-adapter';
import { VirtualTourPlugin } from '@photo-sphere-viewer/virtual-tour-plugin';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { GalleryPlugin } from '@photo-sphere-viewer/gallery-plugin';
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin';
import { StereoPlugin } from '@photo-sphere-viewer/stereo-plugin';
import { SCENES, TILE_LEVELS } from './tour-data.js?v=5';

const EDIT_MODE = new URLSearchParams(location.search).has('editar');
const byId = Object.fromEntries(SCENES.map((s, i) => [s.id, { ...s, index: i }]));
const deg = (v) => `${v}deg`;
const panoPath = (id, file) => `panoramas/${id}/${file}`;
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- ícones ---------- */
const CAN_HOVER = window.matchMedia('(hover: hover)').matches;

const ICON = {
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><rect x="10.6" y="10" width="2.8" height="8" rx="1.2" fill="#fff"/><circle cx="12" cy="6.8" r="1.7" fill="#fff"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15 4.5 9 2.4 3 4.6v17l6-2.2 6 2.1 6-2.2v-17zM10 4.7l4 1.4v13.2l-4-1.4zM5 6l3-1.1v13.3l-3 1.1zm14 12-3 1.1V5.8l3-1.1z"/></svg>',
  arrow:
    '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tour-arrow__disc" cx="50" cy="50" r="46" stroke="#fff" stroke-width="5"/><path d="M50 22 76 56H60v22H40V56H24z" fill="#fff"/></svg>',
};

/* ---------- estrutura dos nós do tour ---------- */
// "para frente" = o ambiente seguinte na ordem da visita
const isForward = (fromId, toId) => byId[toId].index > byId[fromId].index;

function buildNode(scene) {
  return {
    id: scene.id,
    name: scene.name,
    caption: `<strong>${escapeHtml(scene.name)}</strong> · ${escapeHtml(scene.area)}`,
    thumbnail: panoPath(scene.id, 'thumb.jpg'),
    panorama: {
      baseUrl: panoPath(scene.id, 'base.jpg'),
      levels: TILE_LEVELS,
      tileUrl: (col, row, level) => panoPath(scene.id, `tiles/${level}/${col}_${row}.jpg`),
    },
    links: scene.links.map((l) => {
      const forward = isForward(scene.id, l.to);
      const size = forward ? 54 : 38;
      return {
        nodeId: l.to,
        position: { yaw: deg(l.yaw), pitch: deg(l.pitch) },
        arrowStyle: { size: { width: size, height: size } },
        data: { forward },
      };
    }),
    markers: scene.markers.map((m) => ({
      id: `${scene.id}__${m.id}`,
      position: { yaw: deg(m.yaw), pitch: deg(m.pitch) },
      html: `<span class="hotspot" role="button" aria-label="${escapeHtml(m.title)}">${ICON.info}</span>`,
      size: { width: 38, height: 38 },
      anchor: 'center center',
      // no toque não há "passar o mouse": o título já aparece no cartão
      tooltip: CAN_HOVER ? { content: escapeHtml(m.title), position: 'top center' } : undefined,
      data: { area: scene.name, title: m.title, text: m.text },
    })),
    data: scene,
  };
}

/* ---------- transição entre ambientes ---------- */
const TRANSITION = {
  zoom: 0, // ao abrir e ao chegar: zoom mínimo (visão mais ampla possível)
  push: 10, // quanto a câmera "anda" em direção à seta antes de trocar
  fade: 800, // ms do esmaecimento entre as fotos
};
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// direção em que o visitante chega: o oposto da seta que leva de volta
function arrivalPosition(toId, fromId) {
  const back = byId[toId].links.find((l) => l.to === fromId);
  if (!back) return null;
  return { yaw: deg(back.yaw + 180), pitch: '0deg' };
}

/* ---------- visualizador ---------- */
const container = document.getElementById('viewer');
const startId = byId[location.hash.slice(1)] ? location.hash.slice(1) : SCENES[0].id;
const startScene = byId[startId];

const viewer = new Viewer({
  container,
  adapter: [EquirectangularTilesAdapter, { showErrorTile: false, baseBlur: true, antialias: true }],
  defaultYaw: deg(startScene.start.yaw),
  defaultPitch: deg(startScene.start.pitch),
  defaultZoomLvl: TRANSITION.zoom,
  minFov: 18,
  maxFov: 100,
  moveInertia: 0.85,
  mousewheelCtrlKey: true,
  touchmoveTwoFingers: false,
  keyboard: 'always',
  loadingTxt: 'Carregando ambiente…',
  navbar: [
    'zoomOut',
    'zoomIn',
    'gallery',
    'gyroscope',
    'stereo',
    'fullscreen',
  ],
  lang: {
    zoom: 'Zoom',
    zoomOut: 'Afastar',
    zoomIn: 'Aproximar',
    moveUp: 'Olhar para cima',
    moveDown: 'Olhar para baixo',
    moveLeft: 'Girar para a esquerda',
    moveRight: 'Girar para a direita',
    description: 'Descrição',
    download: 'Baixar',
    fullscreen: 'Tela cheia',
    loading: 'Carregando…',
    menu: 'Menu',
    close: 'Fechar',
    twoFingers: 'Use dois dedos para navegar',
    ctrlZoom: 'Clique na foto para usar a rolagem do mouse como zoom',
    loadError: 'Não foi possível carregar este ambiente',
    webglError: 'Seu navegador não suporta WebGL',
    gallery: 'Ambientes',
    gyroscope: 'Giroscópio',
    stereo: 'Modo VR (óculos)',
    stereoNotification: 'Toque em qualquer lugar para sair do modo VR.',
    pleaseRotate: 'Gire o celular para a horizontal',
    tapToContinue: '(ou toque para continuar)',
  },
  plugins: [
    [MarkersPlugin, { clickEventOnMarker: false }],
    [GalleryPlugin, { thumbnailSize: { width: 180, height: 90 }, hideOnClick: true, visibleOnLoad: false }],
    [GyroscopePlugin, { touchmove: true, absolutePosition: false }],
    StereoPlugin,
    [
      VirtualTourPlugin,
      {
        dataMode: 'client',
        positionMode: 'manual',
        renderMode: '3d',
        nodes: SCENES.map(buildNode),
        startNodeId: startId,
        preload: true,
        showLinkTooltip: true,
        getLinkTooltip: (content, link) => {
          const dest = byId[link.nodeId];
          const kicker = link.data?.forward ? 'Próximo ambiente' : 'Voltar para';
          return `<div class="link-tip${link.data?.forward ? '' : ' link-tip--back'}">
            <img src="${panoPath(dest.id, 'thumb.jpg')}" alt="" width="104" height="52">
            <span class="link-tip__text">
              <span class="link-tip__kicker">${kicker}</span>
              <strong>${escapeHtml(dest.name)}</strong>
            </span>
          </div>`;
        },
        arrowStyle: {
          // seta no chão + nome do ambiente de destino logo abaixo dela
          // avanço: seta vermelha, maior e pulsando; volta: seta cinza e menor
          element: (link) => {
            const forward = !!link.data?.forward;
            const name = byId[link.nodeId].name;
            const b = document.createElement('button');
            b.className = `tour-arrow ${forward ? 'tour-arrow--next' : 'tour-arrow--back'}`;
            b.setAttribute('aria-label', `${forward ? 'Próximo ambiente' : 'Voltar para'}: ${name}`);
            b.innerHTML = `<span class="tour-arrow__body">${ICON.arrow}<span class="tour-arrow__label">${escapeHtml(name)}</span></span>`;
            return b;
          },
          size: { width: 64, height: 64 },
        },
        arrowsPosition: { minPitch: 0.3, maxPitch: Math.PI / 2, linkOverlapAngle: Math.PI / 4 },
        // troca sem seta (galeria, mapa, cards): esmaece sem girar a câmera
        transitionOptions: (toNode) => ({
          showLoader: true,
          effect: 'fade',
          speed: TRANSITION.fade,
          rotation: false,
          rotateTo: { yaw: deg(toNode.data.start.yaw), pitch: deg(toNode.data.start.pitch) },
          zoomTo: TRANSITION.zoom,
        }),
      },
    ],
  ],
});

const tour = viewer.getPlugin(VirtualTourPlugin);
const markers = viewer.getPlugin(MarkersPlugin);

/*
 * Navegação pela seta, em duas etapas:
 *  1. a câmera gira até a seta clicada (pelo lado mais curto) e avança um pouco;
 *  2. a foto seguinte surge por esmaecimento já virada para a direção do deslocamento,
 *     então o visitante continua olhando "para a frente", sem giro brusco.
 * Vale também para anterior/próximo, galeria e mapa quando o destino é vizinho.
 */
const baseSetCurrentNode = tour.setCurrentNode.bind(tour);
let navToken = 0;

tour.setCurrentNode = async (nodeId, options, fromLink) => {
  const from = tour.getCurrentNode();
  if (!from || options || nodeId === from.id) return baseSetCurrentNode(nodeId, options, fromLink);

  const token = ++navToken;
  const link = fromLink ?? from.links.find((l) => l.nodeId === nodeId);
  const arrival = arrivalPosition(nodeId, from.id);
  showMoving(nodeId);
  tour.__hideTooltip?.();

  if (link && !REDUCED_MOTION) {
    const target = viewer.dataHelper.cleanPosition(link.position);
    const current = viewer.getPosition();
    const turn = Math.abs(((target.yaw - current.yaw + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
    await viewer.animate({
      yaw: target.yaw,
      pitch: 0,
      zoom: Math.min(viewer.getZoomLevel() + TRANSITION.push, 70),
      speed: Math.round(300 + turn * 190),
    });
    if (token !== navToken) return false;
  }

  const result = await baseSetCurrentNode(
    nodeId,
    {
      showLoader: true,
      effect: REDUCED_MOTION ? 'none' : 'fade',
      speed: TRANSITION.fade,
      rotation: false,
      rotateTo: arrival ?? {
        yaw: deg(byId[nodeId].start.yaw),
        pitch: deg(byId[nodeId].start.pitch),
      },
      zoomTo: TRANSITION.zoom,
    },
    link,
  );
  if (token === navToken) hud.classList.remove('is-moving');
  return result;
};

/* ---------- barra superior dentro do visualizador (título + anterior/próximo) ---------- */
const hud = document.createElement('div');
hud.className = 'tour-hud psv--capture-event';
hud.innerHTML = `
  <button class="tour-hud__nav" data-dir="-1" aria-label="Ambiente anterior">${ICON.prev}</button>
  <div class="tour-hud__title">
    <span class="tour-hud__count"></span>
    <span class="tour-hud__name"></span>
  </div>
  <button class="tour-hud__nav" data-dir="1" aria-label="Próximo ambiente">${ICON.next}</button>`;
viewer.container.appendChild(hud);
hud.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-dir]');
  if (!btn) return;
  const cur = byId[tour.getCurrentNode().id].index;
  const next = SCENES[(cur + Number(btn.dataset.dir) + SCENES.length) % SCENES.length];
  tour.setCurrentNode(next.id);
});

function showMoving(nodeId) {
  hud.classList.add('is-moving');
  hud.querySelector('.tour-hud__name').textContent = `Indo para ${byId[nodeId].name}…`;
}

/* ---------- cartão do ponto de informação (ⓘ) ---------- */
const infoCard = document.createElement('aside');
infoCard.className = 'info-card psv--capture-event';
infoCard.setAttribute('role', 'dialog');
infoCard.setAttribute('aria-live', 'polite');
infoCard.innerHTML = `
  <button class="info-card__close" aria-label="Fechar informação">${ICON.close}</button>
  <p class="info-card__area"></p>
  <h2 class="info-card__title"></h2>
  <p class="info-card__text"></p>`;
viewer.container.appendChild(infoCard);
infoCard.querySelector('.info-card__close').addEventListener('click', () => hideInfo());

function showInfo({ area, title, text }) {
  infoCard.querySelector('.info-card__area').textContent = area;
  infoCard.querySelector('.info-card__title').textContent = title;
  infoCard.querySelector('.info-card__text').textContent = text;
  infoCard.scrollTop = 0;
  infoCard.classList.add('is-open');
  viewer.container.classList.add('info-open');
}
function hideInfo() {
  infoCard.classList.remove('is-open');
  viewer.container.classList.remove('info-open');
}
markers.addEventListener('select-marker', ({ marker }) => {
  if (marker.data?.text) showInfo(marker.data);
});
// toque/clique na foto fora de um ponto fecha o cartão
viewer.addEventListener('click', ({ data }) => {
  if (!data.marker) hideInfo();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideInfo();
});

/* ---------- mapa do percurso (planta esquemática) ---------- */
const mapPanel = document.createElement('aside');
mapPanel.className = 'tour-map psv--capture-event';
mapPanel.setAttribute('aria-label', 'Mapa do percurso');
mapPanel.innerHTML = `
  <header class="tour-map__head">
    <span>Mapa do percurso</span>
    <button class="tour-map__close" aria-label="Fechar mapa">${ICON.close}</button>
  </header>
  ${buildMapSvg()}
  <p class="tour-map__note">Planta esquemática, fora de escala.</p>`;
viewer.container.appendChild(mapPanel);
mapPanel.querySelector('.tour-map__close').addEventListener('click', () => toggleMap(false));

// ícone pequeno para reabrir o mapa (fica visível enquanto o mapa está fechado)
const mapToggle = document.createElement('button');
mapToggle.className = 'tour-map-toggle psv--capture-event';
mapToggle.title = 'Abrir mapa do percurso';
mapToggle.setAttribute('aria-label', 'Abrir mapa do percurso');
mapToggle.innerHTML = ICON.map;
mapToggle.addEventListener('click', () => toggleMap(true));
viewer.container.appendChild(mapToggle);
mapPanel.addEventListener('click', (e) => {
  const spot = e.target.closest('[data-node]');
  if (spot) tour.setCurrentNode(spot.dataset.node);
});
mapPanel.addEventListener('keydown', (e) => {
  const spot = e.target.closest('[data-node]');
  if (spot && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    tour.setCurrentNode(spot.dataset.node);
  }
});

function toggleMap(force) {
  const open = force ?? !mapPanel.classList.contains('is-open');
  mapPanel.classList.toggle('is-open', open);
  container.classList.toggle('map-open', open);
}

function buildMapSvg() {
  const pts = SCENES.map((s) => s.map);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ');
  const rooms = [
    // x, y, w, h, rótulo
    [92, 22, 62, 104, 'Recepção'],
    [154, 22, 62, 104, 'Base\nGenética'],
    [216, 22, 64, 104, 'Visionários'],
    [280, 22, 70, 120, 'Linha do\nTempo'],
    [280, 142, 70, 98, 'Mascates'],
    [168, 126, 112, 114, 'O Dono do Olho'],
    [92, 126, 76, 114, 'Geoparque'],
  ];
  return `
  <svg class="tour-map__svg" viewBox="0 0 360 260" role="group" aria-label="Planta do percurso">
    <rect x="6" y="14" width="74" height="236" rx="10" class="m-ext"/>
    <text x="43" y="32" class="m-label m-label--ext">Parque</text>
    <rect x="92" y="22" width="258" height="218" rx="4" class="m-building"/>
    ${rooms
      .map(
        ([x, y, w, h, label]) =>
          `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="m-room"/><text x="${x + w / 2}" y="${y + 13}" class="m-label">${label.split('\n').map((t, i) => `<tspan x="${x + w / 2}" dy="${i ? 9 : 0}">${t}</tspan>`).join('')}</text>`,
      )
      .join('')}
    <path d="${path}" class="m-path"/>
    ${SCENES.map(
      (s, i) => `
      <g class="m-spot" data-node="${s.id}" tabindex="0" role="button" aria-label="${escapeHtml(s.name)}" transform="translate(${s.map.x} ${s.map.y})">
        <circle r="13" class="m-spot__pulse"/>
        <circle r="8.5" class="m-spot__dot"/>
        <text y="3.4" class="m-spot__num">${i + 1}</text>
        <title>${escapeHtml(s.name)}</title>
      </g>`,
    ).join('')}
  </svg>`;
}

// passar o mouse numa seta destaca o destino no mapa
tour.addEventListener('enter-arrow', ({ link }) => {
  mapPanel.querySelector(`.m-spot[data-node="${link.nodeId}"]`)?.classList.add('is-target');
});
tour.addEventListener('leave-arrow', () => {
  mapPanel.querySelectorAll('.m-spot.is-target').forEach((el) => el.classList.remove('is-target'));
});

/* ---------- sincronização com a página ---------- */
const visited = new Set();
const cards = document.querySelectorAll('[data-scene-card]');
const sceneTitle = document.getElementById('scene-title');
const sceneDesc = document.getElementById('scene-desc');

tour.addEventListener('node-changed', ({ node }) => {
  const scene = byId[node.id];
  hideInfo();
  visited.add(node.id);
  hud.classList.remove('is-moving');
  mapPanel.querySelectorAll('.m-spot.is-target').forEach((el) => el.classList.remove('is-target'));
  hud.querySelector('.tour-hud__count').textContent = `${String(scene.index + 1).padStart(2, '0')} / ${SCENES.length}`;
  const nameEl = hud.querySelector('.tour-hud__name');
  nameEl.textContent = scene.name;
  nameEl.animate?.([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
  mapPanel.querySelectorAll('.m-spot').forEach((el) => {
    el.classList.toggle('is-current', el.dataset.node === node.id);
    el.classList.toggle('is-visited', visited.has(el.dataset.node));
  });
  cards.forEach((c) => {
    const on = c.dataset.sceneCard === node.id;
    c.classList.toggle('is-current', on);
    c.setAttribute('aria-current', on ? 'true' : 'false');
  });
  if (sceneTitle) sceneTitle.textContent = scene.name;
  if (sceneDesc) sceneDesc.textContent = scene.description;
  history.replaceState(null, '', `#${node.id}`);
});

cards.forEach((card) =>
  card.addEventListener('click', (e) => {
    e.preventDefault();
    tour.setCurrentNode(card.dataset.sceneCard);
    container.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }),
);

/* ---------- zoom ---------- */
// Roda do mouse: para não prender a rolagem da página, o zoom pela roda é liberado assim que o
// visitante clica ou arrasta a foto, e volta a pedir isso quando o mouse sai dela.
// Em tela cheia fica sempre liberado. Ctrl + rolagem funciona em qualquer momento.
let wheelActive = false;
const setWheel = (on) => {
  if (on === wheelActive) return;
  wheelActive = on;
  viewer.setOption('mousewheelCtrlKey', !on);
  container.classList.toggle('wheel-on', on);
};
container.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') setWheel(true);
});
container.addEventListener('mouseleave', () => {
  if (!viewer.isFullscreenEnabled()) setWheel(false);
});
viewer.addEventListener('fullscreen', ({ fullscreenEnabled }) => setWheel(fullscreenEnabled));

// com muito zoom, as setas do chão somem para não cobrir o detalhe da foto
viewer.addEventListener('zoom-updated', ({ zoomLevel }) => {
  container.classList.toggle('is-zoomed', zoomLevel > 62);
});

// duplo clique / duplo toque: aproxima no ponto; se já está perto, volta ao normal
viewer.addEventListener('dblclick', ({ data }) => {
  if (data.target?.closest?.('.psv-virtual-tour-link, .hotspot')) return;
  const zoom = viewer.getZoomLevel();
  if (zoom >= 70) {
    viewer.animate({ zoom: TRANSITION.zoom, speed: 500 });
  } else {
    viewer.animate({ yaw: data.yaw, pitch: data.pitch, zoom: Math.min(zoom + 40, 100), speed: 600 });
  }
});

document.querySelectorAll('[data-fullscreen]').forEach((b) => b.addEventListener('click', () => viewer.enterFullscreen()));

/* ---------- modo de ajuste: ?editar=1 ---------- */
if (EDIT_MODE) {
  const toast = document.createElement('div');
  toast.className = 'edit-toast';
  toast.textContent = 'Modo de ajuste: clique na foto para obter yaw/pitch';
  viewer.container.appendChild(toast);
  viewer.addEventListener('click', ({ data }) => {
    const yaw = Math.round((((data.yaw * 180) / Math.PI + 540) % 360) - 180);
    const pitch = Math.round((data.pitch * 180) / Math.PI);
    const txt = `{ yaw: ${yaw}, pitch: ${pitch} }`;
    toast.textContent = `${tour.getCurrentNode().id} → ${txt} (copiado)`;
    navigator.clipboard?.writeText(txt).catch(() => {});
    console.info(tour.getCurrentNode().id, txt);
  });
}

window.__tour = { viewer, tour, markers };
