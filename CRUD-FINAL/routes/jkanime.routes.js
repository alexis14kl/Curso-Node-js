// routes/jkanime.routes.js - Rutas proxy para JKAnime
const express = require('express');
const router = express.Router();

const JKANIME_URL = 'https://jkanime.net';

// Headers comunes para las peticiones a JKAnime
const getHeaders = (referer = JKANIME_URL) => ({
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'es-ES,es;q=0.9',
  'Referer': referer
});

// Obtener catálogo de animes (página principal o búsqueda)
router.get('/catalogo', async (req, res) => {
  try {
    const { pagina = 1, buscar = '' } = req.query;

    let url;
    if (buscar) {
      url = `${JKANIME_URL}/buscar/${encodeURIComponent(buscar)}/${pagina}/`;
    } else {
      url = `${JKANIME_URL}/directorio/${pagina}/`;
    }

    const response = await fetch(url, { headers: getHeaders() });
    const html = await response.text();

    // Extraer animes del HTML
    const animes = extraerAnimes(html);
    const totalPaginas = extraerTotalPaginas(html);

    res.json({
      animes,
      paginaActual: parseInt(pagina),
      totalPaginas,
      busqueda: buscar
    });
  } catch (error) {
    console.error('Error en catálogo:', error);
    res.status(500).json({ error: 'Error al obtener el catálogo' });
  }
});

// Obtener información y episodios de un anime
router.get('/anime/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const url = `${JKANIME_URL}/${slug}/`;

    const response = await fetch(url, { headers: getHeaders() });
    const html = await response.text();

    const info = extraerInfoAnime(html, slug);

    res.json(info);
  } catch (error) {
    console.error('Error en anime:', error);
    res.status(500).json({ error: 'Error al obtener información del anime' });
  }
});

// Obtener URL M3U8 de un episodio
router.get('/episodio/:slug/:numero', async (req, res) => {
  try {
    const { slug, numero } = req.params;
    const episodeUrl = `${JKANIME_URL}/${slug}/${numero}/`;

    // 1. Obtener página del episodio
    const response = await fetch(episodeUrl, { headers: getHeaders() });
    const html = await response.text();

    // 2. Extraer URL del player
    const playerUrls = extraerPlayerUrls(html);

    if (playerUrls.length === 0) {
      return res.status(404).json({ error: 'No se encontraron servidores de video' });
    }

    // 3. Obtener M3U8 del primer servidor disponible
    let m3u8Url = null;

    for (const playerUrl of playerUrls) {
      const fullPlayerUrl = playerUrl.startsWith('http') ? playerUrl : `${JKANIME_URL}${playerUrl}`;

      const playerResponse = await fetch(fullPlayerUrl, {
        headers: getHeaders(episodeUrl)
      });
      const playerHtml = await playerResponse.text();

      m3u8Url = extraerM3U8(playerHtml);
      if (m3u8Url) break;
    }

    if (!m3u8Url) {
      return res.status(404).json({ error: 'No se pudo extraer la URL del video' });
    }

    res.json({
      slug,
      episodio: parseInt(numero),
      m3u8: m3u8Url,
      referer: episodeUrl
    });
  } catch (error) {
    console.error('Error en episodio:', error);
    res.status(500).json({ error: 'Error al obtener el episodio' });
  }
});

// Funciones auxiliares para extraer datos del HTML

function extraerAnimes(html) {
  const animes = [];
  const slugsEncontrados = new Set();
  const excludedSlugs = ['directorio', 'buscar', 'horario', 'top', 'comunidad', 'historial', 'estrenos', 'aplicacion', 'aleatorio', 'usuario', 'dash', 'ajax_search'];

  // Patrón principal basado en la estructura real:
  // <a href="https://jkanime.net/SLUG/">
  //   <img class="card-img-top" src="https://cdn.jkdesu.com/assets/images/animes/image/SLUG.jpg" alt="TITULO">
  //   <h5 class="strlimit padtitle card-title">TITULO</h5>
  // </a>

  // Buscar imágenes con alt que contiene el título
  const imgRegex = /<a[^>]*href="https:\/\/jkanime\.net\/([^"\/]+)\/"[^>]*>[\s\S]*?<img[^>]*class="card-img-top"[^>]*src="(https:\/\/cdn\.jkdesu\.com\/assets\/images\/animes\/image\/[^"]+)"[^>]*alt="([^"]+)"/gi;

  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    const slug = match[1];
    if (!slugsEncontrados.has(slug) && !excludedSlugs.includes(slug)) {
      slugsEncontrados.add(slug);
      animes.push({
        slug: slug,
        imagen: match[2],
        titulo: match[3].trim()
      });
    }
  }

  // Patrón alternativo: solo img con src y alt (sin class específica)
  if (animes.length === 0) {
    const altRegex = /<a[^>]*href="https:\/\/jkanime\.net\/([^"\/]+)\/"[^>]*>[\s\S]*?<img[^>]*src="(https:\/\/cdn\.jkdesu\.com\/assets\/images\/animes\/image\/[^"]+)"[^>]*alt="([^"]+)"/gi;

    while ((match = altRegex.exec(html)) !== null) {
      const slug = match[1];
      if (!slugsEncontrados.has(slug) && !excludedSlugs.includes(slug)) {
        slugsEncontrados.add(slug);
        animes.push({
          slug: slug,
          imagen: match[2],
          titulo: match[3].trim()
        });
      }
    }
  }

  // Tercer intento: buscar img primero, luego alt
  if (animes.length === 0) {
    const simpleRegex = /src="(https:\/\/cdn\.jkdesu\.com\/assets\/images\/animes\/image\/([^"]+\.jpg))"[^>]*alt="([^"]+)"/gi;

    while ((match = simpleRegex.exec(html)) !== null) {
      const slug = match[2].replace('.jpg', '');
      if (!slugsEncontrados.has(slug) && !excludedSlugs.includes(slug)) {
        slugsEncontrados.add(slug);
        animes.push({
          slug: slug,
          imagen: match[1],
          titulo: match[3].trim()
        });
      }
    }
  }

  return animes;
}

function extraerTotalPaginas(html) {
  // Buscar el número más alto en la paginación
  // Formato: href="https://jkanime.net/directorio/1?p=150"
  const paginationRegex = /\?p=(\d+)/g;
  let maxPage = 1;
  let match;

  while ((match = paginationRegex.exec(html)) !== null) {
    const page = parseInt(match[1]);
    if (page > maxPage) maxPage = page;
  }

  // También buscar en formato directorio/X/
  const dirRegex = /directorio\/\d+\?p=(\d+)/g;
  while ((match = dirRegex.exec(html)) !== null) {
    const page = parseInt(match[1]);
    if (page > maxPage) maxPage = page;
  }

  return maxPage;
}

function extraerInfoAnime(html, slug) {
  const info = {
    slug,
    titulo: '',
    imagen: '',
    sinopsis: '',
    tipo: '',
    estado: '',
    episodios: []
  };

  // Extraer título
  const tituloMatch = html.match(/<h1[^>]*>([^<]+)<\/h1>/i) ||
                      html.match(/<title>([^<]+)/i);
  if (tituloMatch) {
    info.titulo = tituloMatch[1].replace(/ - JkAnime.*$/i, '').trim();
  }

  // Extraer imagen
  const imgMatch = html.match(/cdn\.jkdesu\.com\/assets\/images\/animes\/image\/([^"]+\.jpg)/i);
  if (imgMatch) {
    info.imagen = `https://cdn.jkdesu.com/assets/images/animes/image/${imgMatch[1]}`;
  }

  // Extraer sinopsis
  const sinopsisMatch = html.match(/<p class="[^"]*sinopsis[^"]*"[^>]*>([\s\S]*?)<\/p>/i) ||
                        html.match(/<div class="[^"]*sinopsis[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  if (sinopsisMatch) {
    info.sinopsis = sinopsisMatch[1].replace(/<[^>]+>/g, '').trim();
  }

  // Extraer episodios - buscar links a episodios
  const episodioRegex = new RegExp(`href="https?://jkanime\\.net/${slug}/(\\d+)/"`, 'gi');
  const episodiosSet = new Set();
  let match;

  while ((match = episodioRegex.exec(html)) !== null) {
    episodiosSet.add(parseInt(match[1]));
  }

  // También buscar en el script de paginación
  const totalEpsMatch = html.match(/"total":(\d+)/);
  if (totalEpsMatch) {
    const total = parseInt(totalEpsMatch[1]);
    for (let i = 1; i <= total; i++) {
      episodiosSet.add(i);
    }
  }

  info.episodios = Array.from(episodiosSet).sort((a, b) => a - b);

  // Si no encontramos episodios, intentar extraer el rango
  if (info.episodios.length === 0) {
    const rangeMatch = html.match(/(\d+)\s*-\s*(\d+)\s*episodios?/i) ||
                       html.match(/episodios?:\s*(\d+)/i);
    if (rangeMatch) {
      const total = parseInt(rangeMatch[2] || rangeMatch[1]);
      for (let i = 1; i <= total; i++) {
        info.episodios.push(i);
      }
    }
  }

  return info;
}

function extraerPlayerUrls(html) {
  const urls = [];

  // Buscar iframes del player JKAnime
  const playerRegex = /\/jkplayer\/um[v]?\?e=([^&"']+)&t=([^&"']+)(?:&op=([^"'&]+))?/g;
  let match;

  while ((match = playerRegex.exec(html)) !== null) {
    const e = match[1];
    const t = match[2];
    const op = match[3];

    let url;
    if (op) {
      url = `/jkplayer/um?e=${e}&t=${t}&op=${op}`;
    } else {
      url = `/jkplayer/umv?e=${e}&t=${t}`;
    }

    if (!urls.includes(url)) {
      urls.push(url);
    }
  }

  return urls;
}

function extraerM3U8(html) {
  // Patrones para encontrar la URL M3U8
  const patterns = [
    /url:\s*['"]([^'"]+\.m3u8[^'"]*)['"]/,
    /hls\.loadSource\(\s*['"]([^'"]+\.m3u8[^'"]*)['"]/,
    /['"]([^'"]*\.m3u8\?[^'"]+)['"]/,
    /(https?:\/\/[^'"]+\.m3u8[^'"]*)/
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match && match[1].startsWith('http')) {
      return match[1];
    }
  }

  return null;
}

module.exports = router;
