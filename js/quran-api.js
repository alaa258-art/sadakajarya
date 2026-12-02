const quranAPI = (() => {
  const CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions';
  const API_BASE = 'https://api.alquran.cloud/v1';
  const cache = {};
  let isOnline = navigator.onLine;

  function checkConnection() {
    isOnline = navigator.onLine;
  }
  window.addEventListener('online', checkConnection);
  window.addEventListener('offline', checkConnection);

  async function fetchJSON(url, useCache = true) {
    const cacheKey = url;
    if (useCache && cache[cacheKey] && Date.now() - cache[cacheKey].timestamp < 24 * 60 * 60 * 1000) {
      return cache[cacheKey].data;
    }
    try {
      const response = await fetch(url, { cache: 'default' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (useCache) {
        cache[cacheKey] = { data, timestamp: Date.now() };
      }
      return data;
    } catch (e) {
      console.error('Quran API fetch error:', e);
      return null;
    }
  }

  // Get all available recitations
  async function getRecitations() {
    const data = await fetchJSON(`${API_BASE}/available`);
    if (!data) return [];
    return data.recitations || [];
  }

  // Get surah with specific reciter
  async function getSurah(surahNo, reciter = 'mishary') {
    // Try API first, fallback to local data
    try {
      // Common reciters mapping
      const reciterUrls = {
        mishary: `${API_BASE}/surah/${surahNo}/ar.mishary`,
        AbdulBasit: `${API_BASE}/surah/${surahNo}/ar.abdulbasit`,
        Sudais: `${API_BASE}/surah/${surahNo}/ar.sudais`,
        Shuraym: `${API_BASE}/surah/${surahNo}/ar.shuraim`,
        Husary: `${API_BASE}/surah/${surahNo}/ar.husary`
      };
      const url = reciterUrls[reciter] || reciterUrls.mishary;
      return await fetchJSON(url);
    } catch (e) {
      // Fallback to local data from data.js
      return fallbackSurah(surahNo);
    }
  }

  // Search verses with translation and tafsir
  async function searchVerses(query) {
    try {
      const data = await fetchJSON(`${API_BASE}/search/${query}`);
      return data || [];
    } catch (e) {
      console.error('Search error:', e);
      return [];
    }
  }

  // GetJuz (part)
  async function getJuz(juzNo) {
    try {
      const data = await fetchJSON(`${API_BASE}/juz/${juzNo}/ar.alafasy`);
      return data;
    } catch (e) {
      console.error('Juz error:', e);
      return null;
    }
  }

  // GetJuz juz (part) without reciter specified
  async function getJuz2(juzNo) {
    try {
      const data = await fetchJSON(`${API_BASE}/juz/${juzNo}`);
      return data;
    } catch (e) {
      console.error('Juz2 error:', e);
      return null;
    }
  }

  function fallbackSurah(surahNo) {
    const allQuran = window.quranData || [];
    const surah = allQuran.find((s) => s.surah === surahNo);
    if (!surah) return null;
    return {
      surah: surah.surah,
      surahEn: surah.surahEn,
      ayahs: surah.ayahs.map((a) => ({
        number: a.ayah,
        text: a.textAr,
        translation: a.translation
      }))
    };
  }

  // GetJuz number from page number
  async function getJuzFromPage(page) {
    try {
      const data = await fetchJSON(`${API_BASE}/page/${page}/ar.alafasy`);
      return data;
    } catch (e) {
      console.error('JuzFromPage error:', e);
      return null;
    }
  }

  return { getRecitations, getSurah, searchVerses, getJuz, getJuz2, getJuzFromPage, fallbackSurah, isOnline };
})();
