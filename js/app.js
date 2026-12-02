// Web de L'Abelluco: idioma i carrusel. Totes les pàgines carreguen aquest fitxer.
//
// Cada idioma té les seves pàgines: el català a l'arrel, el castellà a es/ i
// l'anglès a en/, generades per eines/generar-idiomes.mjs. Aquí no es tradueix
// res: el selector porta a la mateixa pàgina en l'altre idioma (les adreces
// surten dels <link rel="alternate" hreflang> de la capçalera), i l'script
// d'idiomes ja l'escriu a l'HTML.
import { configurarI18n, idiomes } from '../nucli/js/i18n/i18n.js';
import { inicialitzarCarrusel } from './carrusel.js';

const CLAU = 'abelluco-idioma';
configurarI18n({ clau: CLAU, idiomes: ['ca', 'es', 'en'], perDefecte: 'en' });

const idiomaPagina = document.documentElement.lang;
const esRobot = /bot|crawl|spider|slurp|Google-InspectionTool|Lighthouse|facebookexternalhit|WhatsApp/i.test(navigator.userAgent);

// Adreça d'aquesta pàgina en un altre idioma, al mateix servidor (també en local).
function adrecaEn(idioma) {
  const enllac = document.querySelector(`link[rel="alternate"][hreflang="${idioma}"]`);
  return new URL(enllac.href).pathname + window.location.hash;
}

function desarIdioma(idioma) {
  try {
    localStorage.setItem(CLAU, idioma);
  } catch {
    // Sense emmagatzematge (mode privat...): no es recorda per a la propera visita.
  }
}

function idiomaDesat() {
  try {
    const desat = localStorage.getItem(CLAU);
    return idiomes().includes(desat) ? desat : null;
  } catch {
    return null;
  }
}

// Primer idioma del navegador que tingui la web, si no és el català.
function idiomaNavegador() {
  const preferits = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
  for (const preferit of preferits) {
    const codi = preferit.toLowerCase().split('-')[0];
    if (idiomes().includes(codi)) return codi;
  }
  return null;
}

// On ha d'anar qui arriba a aquesta pàgina. No hi ha redirecció automàtica per
// l'idioma del navegador (Google la desaconsella): només hi va qui ha triat un
// idioma expressament, amb el selector, la franja o una adreça antiga ?idioma=.
// Els robots no van mai enlloc: han de veure cada pàgina tal com és.
function idiomaDesti() {
  if (esRobot) return idiomaPagina;
  const parametre = new URLSearchParams(window.location.search).get('idioma');
  if (idiomes().includes(parametre)) {
    desarIdioma(parametre);
    return parametre;
  }
  const desat = idiomaDesat();
  if (idiomaPagina === 'ca' && desat) return desat;
  return idiomaPagina;
}

// Franja que suggereix la versió de l'idioma del navegador (només a les pàgines
// catalanes i a qui encara no ha triat). Es tanca per sempre en triar o tancar.
const AVIS = {
  es: { text: 'Esta página también está en castellano.', enllac: 'Ver en castellano', tancar: 'Cerrar' },
  en: { text: 'This page is also available in English.', enllac: 'View in English', tancar: 'Close' },
};

function mostrarAvisIdioma() {
  if (esRobot || idiomaPagina !== 'ca' || idiomaDesat()) return;
  const idioma = idiomaNavegador();
  const textos = AVIS[idioma];
  if (!textos) return;
  const avis = document.createElement('div');
  avis.className = 'avis-idioma';
  avis.lang = idioma;
  avis.innerHTML = `<div class="contingut avis-idioma__fila">
    <span>${textos.text}</span>
    <a class="avis-idioma__enllac" href="${adrecaEn(idioma)}" hreflang="${idioma}">${textos.enllac} →</a>
    <button type="button" class="avis-idioma__tancar" aria-label="${textos.tancar}">×</button>
  </div>`;
  avis.querySelector('a').addEventListener('click', () => desarIdioma(idioma));
  avis.querySelector('button').addEventListener('click', () => {
    desarIdioma('ca');
    avis.remove();
  });
  document.body.prepend(avis);
}

const desti = idiomaDesti();
if (desti !== idiomaPagina) {
  window.location.replace(adrecaEn(desti));
} else if (window.location.search) {
  history.replaceState(null, '', window.location.pathname + window.location.hash);
}

// Selector: l'escriu l'script d'idiomes a l'HTML (enllaços normals, que els
// cercadors segueixen). Aquí només es recorda la tria; si una pàgina antiga el
// tingués buit, es pinta.
function prepararSelector() {
  const contenidor = document.getElementById('selector-idioma');
  if (!contenidor) return;
  if (!contenidor.querySelector('a')) {
    contenidor.innerHTML = idiomes().map((idioma) => {
      const actiu = idioma === idiomaPagina;
      return `<a class="selector-idioma__opcio${actiu ? ' selector-idioma__opcio--actiu' : ''}" href="${adrecaEn(idioma)}" hreflang="${idioma}" lang="${idioma}"${actiu ? ' aria-current="true"' : ''}>${idioma.toUpperCase()}</a>`;
    }).join('');
  }
  contenidor.querySelectorAll('a').forEach((enllac) => {
    enllac.addEventListener('click', () => desarIdioma(enllac.hreflang));
  });
}

if (desti === idiomaPagina) mostrarAvisIdioma();
prepararSelector();
document.querySelectorAll('.carrusel').forEach(inicialitzarCarrusel);
