const QURAN_AUDIO_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/audio/ar.mishary/';

const audioPlayer = (() => {
  let audio = null;
  let currentSurah = null;
  let isPlaying = false;

  const qaris = [
    { id: 'mishary', name: 'مشاري راشد العفاسي', base: 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/audio/ar.mishary/' },
    { id: 'abdul_basit', name: 'عبد الباسط عبد الصمد', base: 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/audio/ar.abdulbasit/' },
    { id: 'sudais', name: 'عبد الرحمن السديس', base: 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/audio/ar.sudais/' },
    { id: 'shuraim', name: 'سعود الشريم', base: 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/audio/ar.shuraim/' }
  ];

  let selectedQari = qaris[0];

  function init() {
    audio = new Audio();
    audio.crossOrigin = 'anonymous';

    const playBtn = document.getElementById('audioPlayPause');
    const prevBtn = document.getElementById('audioPrev');
    const nextBtn = document.getElementById('audioNext');
    const progress = document.getElementById('audioProgress');

    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', () => changeSurah(-1));
    nextBtn.addEventListener('click', () => changeSurah(1));
    progress.addEventListener('input', (e) => {
      if (audio && currentSurah) audio.currentTime = (e.target.value / 100) * audio.duration;
    });
    audio.addEventListener('timeupdate', () => {
      if (!audio.duration) return;
      const pct = (audio.currentTime / audio.duration) * 100;
      document.getElementById('audioProgress').value = pct;
      document.getElementById('audioCurrentTime').textContent = formatTime(audio.currentTime);
    });
    audio.addEventListener('loadedmetadata', () => {
      document.getElementById('audioDuration').textContent = formatTime(audio.duration);
    });
    audio.addEventListener('ended', () => {
      isPlaying = false;
      document.getElementById('audioPlayPause').textContent = 'تشغيل';
    });

    renderQariList();
    renderSurahList();
    loadSelectedQari();
  }

  function loadSelectedQari() {
    try {
      const raw = localStorage.getItem('sadaqa-jariya-qari');
      if (raw) {
        const id = raw;
        selectedQari = qaris.find((q) => q.id === id) || qaris[0];
      }
    } catch (e) {}
    const sel = document.getElementById('settingQari');
    if (sel) sel.value = selectedQari.id;
  }

  function saveSelectedQari(id) {
    try { localStorage.setItem('sadaqa-jariya-qari', id); } catch (e) {}
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function renderQariList() {
    const container = document.getElementById('qariList');
    if (!container) return;
    container.innerHTML = '';
    qaris.forEach((q) => {
      const div = document.createElement('div');
      div.className = `audio-item ${selectedQari.id === q.id ? 'active' : ''}`;
      div.textContent = q.name;
      div.onclick = () => {
        selectedQari = q;
        saveSelectedQari(q.id);
        document.getElementById('settingQari').value = q.id;
        renderQariList();
        renderSurahList();
        if (currentSurah) playSurah(currentSurah);
      };
      container.appendChild(div);
    });
  }

  function renderSurahList() {
    const container = document.getElementById('surahAudioList');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 1; i <= 114; i++) {
      const div = document.createElement('div');
      div.className = `audio-item ${currentSurah === i ? 'active' : ''}`;
      div.textContent = `سورة ${i}`;
      div.onclick = () => playSurah(i);
      container.appendChild(div);
    }
  }

  async function playSurah(surahNo) {
    currentSurah = surahNo;
    const url = `${selectedQari.base}${surahNo}.mp3`;
    document.getElementById('audioSurah').textContent = `سورة ${surahNo}`;
    document.getElementById('audioTitle').textContent = selectedQari.name;
    renderSurahList();

    try {
      audio.src = url;
      await audio.play();
      isPlaying = true;
      document.getElementById('audioPlayPause').textContent = 'إيقاف';
    } catch (e) {
      console.error('Audio play error:', e);
      document.getElementById('audioPlayPause').textContent = 'فشل التحميل';
    }
  }

  function togglePlay() {
    if (!currentSurah) return;
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
      document.getElementById('audioPlayPause').textContent = 'تشغيل';
    } else {
      audio.play().then(() => {
        isPlaying = true;
        document.getElementById('audioPlayPause').textContent = 'إيقاف';
      }).catch((e) => console.error(e));
    }
  }

  function changeSurah(delta) {
    if (!currentSurah) return;
    let next = currentSurah + delta;
    if (next < 1) next = 114;
    if (next > 114) next = 1;
    playSurah(next);
  }

  return { init, playSurah, togglePlay, renderQariList, renderSurahList };
})();
