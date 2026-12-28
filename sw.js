/* A Cidade de Bella: guarda os arquivos do jogo no aparelho para ele abrir sem internet.
   Ao publicar uma versão nova do jogo, aumente o número abaixo. */
const VERSAO = 'cidade-de-bella-v37';
const ARQUIVOS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'vendor/three.min.js',
  'vendor/GLTFLoader.js',
  'vendor/meshopt_decoder.js',
  'models/izabella.glb',
  'models/papai.glb',
  'models/tio.glb',
  'models/tia.glb',
  'models/vovo.glb',
  'models/vovoh.glb',
  'models/cachorro.glb',
  'models/amiga.glb',
  'models/amiga-piscina.jpg',
  'models/carro-da-bella.glb',
  'models/produtos.glb',
  'models/arvore-da-bella.glb',
  'models/carrinho-mercado.glb',
  'models/props/bear.glb',
  'models/props/books.glb',
  'models/props/coatRackStanding.glb',
  'models/props/flower_purpleA.glb',
  'models/props/flower_redA.glb',
  'models/props/flower_yellowB.glb',
  'models/props/kitchenBlender.glb',
  'models/props/kitchenCoffeeMachine.glb',
  'models/props/lampRoundFloor.glb',
  'models/props/laptop.glb',
  'models/props/mushroom_redGroup.glb',
  'models/props/plantSmall1.glb',
  'models/props/plantSmall2.glb',
  'models/props/plant_bushDetailed.glb',
  'models/props/plant_bushLarge.glb',
  'models/props/pottedPlant.glb',
  'models/props/toaster.glb',
  'models/props/tree_default.glb',
  'models/props/tree_detailed.glb',
  'models/props/tree_fat.glb',
  'models/props/tree_oak.glb',
  'sounds/musica-fundo.mp3',
  'sounds/musica-casa.mp3',
  'sounds/bella/fala-carro.mp3',
  'sounds/papai/fala-geladeira.mp3',
  'sounds/papai/fala-mercado.mp3',
  'fonts/baloo2.woff2',
  'fonts/nunito.woff2',
  'sounds/papai/fala-guardar.mp3',
  'sounds/papai/fala-escola.mp3',
  'sounds/papai/fala-clube.mp3',
  'sounds/papai/fala-academia.mp3',
  'sounds/papai/fala-passeio.mp3',
  'sounds/papai/fala-desafios.mp3',
  'sounds/papai/fala-parabens.mp3',
  'icons/favicon.jpg',
  'icons/apple-touch-icon.jpg',
  'icons/icon-192.jpg',
  'icons/icon-512.jpg',
  'icons/pilotos/bella.webp',
  'icons/pilotos/papai.webp',
  'icons/pilotos/vovo.webp',
  'icons/pilotos/vovoh.webp',
  'icons/pilotos/tio.webp',
  'icons/pilotos/tia.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(VERSAO).then(cache => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // A página do jogo: tenta a internet primeiro (para pegar atualizações) e cai na cópia guardada se estiver sem sinal.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => { const copia = res.clone(); caches.open(VERSAO).then(c => c.put('index.html', copia)); return res; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // Os demais arquivos (motor 3D, fontes, ícones): usa a cópia guardada e só busca na internet se não tiver.
  event.respondWith(
    caches.match(req).then(guardado => guardado || fetch(req).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
      return res;
    }))
  );
});
