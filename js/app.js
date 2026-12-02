const app = (() => {
  let state = {
    userName: '', totalVerses: 0, streakDays: 0, lastReadDate: null,
    dailyVerse: null, dailyReminder: null, readings: [], sadaqas: [],
    notificationsEnabled: false, lang: 'ar', totalRewards: 0,
    isOnline: navigator.onLine
  };
  const els = {};

  function init() {
    cacheElements(); loadState(); setupConnectionMonitor();
    i18nSetLang(state.lang); setupNavigation(); setupLanguage();
    setupNotifications(); loadDailyContent(); setupProgress(); setupSadaqa();
    setupSettings(); goodDeeds.init(); shareRewards.init(); audioPlayer.init();
    updateUI(); scheduleDailyNotification();
  }
  function cacheElements() {
    const ids = ['appTitle','langBtn','menuBtn','closeMenu','overlay','sidebar',
      'verseArabic','verseTranslation','verseTafsir','verseTitle','verseMeta',
      'shareVerseBtn','markReadBtn','totalVerses','streakDays','totalRewards',
      'progressCount','progressType','addProgressBtn','progressChart','progressSummary',
      'sadaqaTotal','sadaqaCurrency','sadaqaHistory','sadaqaAmount','donateBtn',
      'shareSadaqaBtn','customAmount','settingLang','toggleNotifications',
      'settingUserName','resetDataBtn','settingQari','profileName','profilePoints',
      'reportWeekly','reportMonthly','reportTotalSadaqa','reportDays','reportList',
      'dailyReminderText','dailyReminderRef',
      'hadithText','hadithSource','yearText','yearSource'];
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }
  function loadState() {
    try { const raw = localStorage.getItem('sadaqa-jariya-state'); if (raw) state = { ...state, ...JSON.parse(raw) }; } catch (e) {}
  }
  function saveState() {
    try { localStorage.setItem('sadaqa-jariya-state', JSON.stringify(state)); } catch (e) {}
    updateUI();
  }
  function setLang(lang) { state.lang = lang; i18nSetLang(lang); saveState(); if (els.langBtn) els.langBtn.textContent = lang === 'ar' ? 'EN' : 'AR'; }
  let currentLang = 'ar';
  function i18nSetLang(lang) {
    currentLang = lang; document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    updateAllText(); updateUI();
  }
  function t(key) { return translations[currentLang][key] || key; }
  function updateAllText() {
    const map = { appTitle:'appTitle', verseTitle:'verseTitle', shareVerseBtn:'shareVerse', markReadBtn:'markRead', totalVerses:'totalVerses', streakDays:'streakDays', addProgressBtn:'addProgress', donateBtn:'donate', shareSadaqaBtn:'shareSadaqa', toggleNotifications:'notifications', settingUserName:'username', resetDataBtn:'resetData' };
    Object.entries(map).forEach(([id,k]) => { if (els[id]) els[id].textContent = t(k); });
    ['food','sponsor','knowledge','customAmount'].forEach((k) => { const b = document.querySelector(`[data-type="${k}"]`); if (b) b.textContent = t(k); });
    if (els.settingLang) els.settingLang.value = currentLang;
    if (els.toggleNotifications) els.toggleNotifications.textContent = t('enable');
    if (els.settingUserName) els.settingUserName.value = state.userName || '';
  }
  function setupNavigation() {
    els.menuBtn.addEventListener('click', () => { els.sidebar.classList.add('open'); els.overlay.classList.add('visible'); });
    els.closeMenu.addEventListener('click', closeMenu); els.overlay.addEventListener('click', closeMenu);
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active'); showSection(btn.dataset.section); closeMenu();
      });
    });
    document.getElementById('shareHadithBtn').addEventListener('click', shareHadith);
    document.getElementById('shareYearBtn').addEventListener('click', shareYear);
  }
  function closeMenu() { els.sidebar.classList.remove('open'); els.overlay.classList.remove('visible'); }
  window.showSection = (id) => {
    document.querySelectorAll('.section').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(id); if (target) target.classList.add('active');
    if (els.appTitle) els.appTitle.textContent = t(id) || t('appTitle');
    if (id === 'audio') { audioPlayer.renderQariList(); audioPlayer.renderSurahList(); }
    if (id === 'hadith') loadHadith();
    if (id === 'year') loadYear();
    if (id === 'share') shareRewards.updateStats();
  };

  function setupConnectionMonitor() {
    state.isOnline = navigator.onLine;
    els.onlineIndicator = els.onlineIndicator || document.createElement('div');
    els.onlineIndicator.style.cssText = 'position:fixed;top:10px;right:10px;padding:4px 8px;background:#10b981;color:#fff;border-radius:20px;font-size:0.75rem;z-index:9999;display:none';
    els.onlineIndicator.textContent = state.isOnline ? 'أونلاين' : 'منفصل';
    document.body.appendChild(els.onlineIndicator);
    els.sidebar.addEventListener('mouseenter', () => { els.onlineIndicator.style.display = 'block'; });
    els.sidebar.addEventListener('mouseleave', () => { els.onlineIndicator.style.display = 'none'; });
    window.addEventListener('online', () => { state.isOnline = true; if (els.onlineIndicator) els.onlineIndicator.textContent = 'أونلاين'; });
    window.addEventListener('offline', () => { state.isOnline = false; if (els.onlineIndicator) els.onlineIndicator.textContent = 'منفصل'; });
  }

  async function loadDailyContent() {
    const today = new Date().toDateString();
    if (state.dailyVerse && state.dailyVerse.date === today) renderDailyVerse(state.dailyVerse);
    else await pickDailyVerse();
    if (state.dailyReminder && state.dailyReminder.date === today) renderReminder(state.dailyReminder);
    else pickDailyReminder();
  }
  async function pickDailyVerse() {
    try {
      // Try API first, fallback to local data
      const recitations = await quranAPI.getRecitations();
      const selectedReciter = recitations ? recitations[0].en || recitations[0].en : 'mishary';
      const surahNo = Math.floor(Math.random() * 114) + 1;
      const ayahNo = Math.floor(Math.random() * 20) + 1; // up to 20 ayat per surah
      const ayah = await quranAPI.getSurah(surahNo, selectedReciter);
      if (!ayah || !ayah.data) {
        // Fallback to local data
        const localSurah = quranData.find((s) => s.surah === surahNo);
        if (localSurah) {
          const localAyah = localSurah.ayahs.find((a) => a.ayah === ayahNo);
          if (localAyah) {
            const v = {
              date: today(),
              surah: localSurah.surah,
              surahEn: localSurah.surahEn,
              ayah: localAyah.ayah,
              textAr: localAyah.textAr,
              translation: localAyah.translation,
              reciter: selectedReciter
            };
            state.dailyVerse = v; saveState(); renderDailyVerse(v);
            return;
          }
        }
        // If no local data either, just pick another ayah
        pickDailyVerse();
        return;
      }
      const ayahData = ayah.data.ayahs.find((a) => a.ayah === ayahNo);
      if (!ayahData) {
        pickDailyVerse();
        return;
      }
      const v = {
        date: today(),
        surah: ayah.data.surah,
        surahEn: ayah.data.englishName,
        ayah: ayahData.ayah,
        textAr: ayahData.text,
        translation: ayahData.translation,
        reciter: selectedReciter
      };
      state.dailyVerse = v; saveState(); renderDailyVerse(v);
    } catch (e) {
      // Fallback to local quranData
      try {
        const surahNo = Math.floor(Math.random() * quranData.length);
        const ayahNo = Math.floor(Math.random() * quranData[surahNo].ayahs.length) + 1;
        const ayah = quranData[surahNo].ayahs.find((a) => a.ayah === ayahNo);
        if (ayah) {
          const v = {
            date: today(),
            surah: quranData[surahNo].surah,
            surahEn: quranData[surahNo].surahEn,
            ayah: ayah.ayah,
            textAr: ayah.textAr,
            translation: ayah.translation,
            reciter: 'local'
          };
          state.dailyVerse = v; saveState(); renderDailyVerse(v);
        } else {
          renderDailyVerse(quranData[0]);
        }
      } catch (e2) {
        renderDailyVerse(quranData[0]);
      }
    }
  }
  function renderDailyVerse(v) {
    if (els.verseArabic) els.verseArabic.textContent = v.textAr;
    if (els.verseMeta) els.verseMeta.textContent = `${v.surah} (${v.surahEn}) - ${t('ayat')} ${v.ayah}`;
    if (els.verseTranslation) els.verseTranslation.textContent = v.translation;
    if (els.verseTafsir) els.verseTafsir.textContent = v.tafsir;
    if (els.verseTitle) els.verseTitle.textContent = t('verseTitle');
  }
  function pickDailyReminder() {
    const reminders = state.lang === 'ar' ?
      [ { text: 'قال صلى الله عليه وسلم: "أحب الأعمال إلى الله أدومها وإن قل".', ref: 'متفق عليه' }, { text: 'لا تحقرن من المعروف شيئًا.', ref: 'مسلم' }, { text: 'ابتسم في وجه أخيك صدقة.', ref: 'ترمذي' } ] :
      [ { text: 'The most beloved deeds to Allah are the most consistent, even if small.', ref: 'Sahih' }, { text: 'Do not belittle any good deed.', ref: 'Muslim' }, { text: 'Smiling in your brother\'s face is charity.', ref: 'Tirmidhi' } ];
    const r = reminders[Math.floor(Math.random() * reminders.length)]; r.date = today();
    state.dailyReminder = r; saveState(); renderReminder(r);
  }
  function renderReminder(r) {
    if (els.dailyReminderText) els.dailyReminderText.textContent = r.text;
    if (els.dailyReminderRef) els.dailyReminderRef.textContent = r.ref;
  }
  function markVerseRead() {
    const today = new Date().toDateString();
    if (state.lastReadDate !== today) { state.streakDays++; state.lastReadDate = today; }
    state.totalVerses++; state.readings.push({ date: today, count: 1, type: 'verse' });
    saveState(); showToast(t('markRead'));
  }
  function setupProgress() {
    els.addProgressBtn.addEventListener('click', () => {
      const count = parseInt(els.progressCount.value, 10) || 0; const type = els.progressType.value;
      if (count <= 0) return;
      const today = new Date().toDateString();
      if (state.lastReadDate !== today) { state.streakDays++; state.lastReadDate = today; }
      state.totalVerses += count; state.readings.push({ date: today, count, type });
      els.progressCount.value = ''; saveState(); renderProgressChart();
      showToast(`+${count} ${t(type)}`);
    });
    renderProgressChart();
  }
  function renderProgressChart() {
    if (!els.progressChart) return;
    const data = {};
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); data[d.toDateString()] = 0; }
    state.readings.forEach((r) => { data[r.date] = (data[r.date] || 0) + r.count; });
    els.progressChart.innerHTML = '';
    Object.entries(data).forEach(([date, count]) => {
      const bar = document.createElement('div'); bar.className = 'bar'; bar.style.height = `${Math.max(count * 20, 20)}px`;
      const lbl = document.createElement('div'); lbl.className = 'bar-label'; lbl.textContent = new Date(date).toLocaleDateString(state.lang, { weekday: 'short' });
      const wrap = document.createElement('div'); wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center'; wrap.appendChild(bar); wrap.appendChild(lbl);
      els.progressChart.appendChild(wrap);
    });
    const weekly = Object.values(data).reduce((a,b) => a + b, 0);
    const now = new Date();
    const monthly = state.readings.filter((r) => { const d = new Date(r.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).reduce((a,b) => a + b.count, 0);
    if (els.progressSummary) els.progressSummary.textContent = `الأسبوع: ${weekly} ${t('verses')} · الشهر: ${monthly} ${t('verses')}`;
    updateStats();
  }
  function setupSadaqa() {
    const container = document.querySelector('.sadaqa-options');
    sadaqaTypes.forEach((t) => {
      const btn = document.createElement('button'); btn.className = 'sadaqa-btn'; btn.dataset.type = t.id;
      btn.textContent = state.lang === 'ar' ? t.labelAr : t.labelEn;
      btn.onclick = () => { document.querySelectorAll('.sadaqa-btn').forEach((b) => b.classList.remove('selected')); btn.classList.add('selected'); els.customAmount.style.display = t.id === 'custom' ? 'flex' : 'none'; };
      container.appendChild(btn);
    });
    els.donateBtn.addEventListener('click', () => {
      const active = document.querySelector('.sadaqa-btn.selected'); if (!active) return;
      const type = active.dataset.type; let amount = type === 'custom' ? (parseInt(els.sadaqaAmount.value, 10) || 0) : 1;
      if (type === 'custom' && amount <= 0) return;
      state.sadaqas.push({ type, amount, date: new Date().toISOString() });
      saveState(); renderSadaqaHistory();
      els.sadaqaAmount.value = ''; document.querySelectorAll('.sadaqa-btn').forEach((b) => b.classList.remove('selected')); els.customAmount.style.display = 'none';
      showToast(t('donate'));
    });
    els.shareSadaqaBtn.addEventListener('click', shareSadaqa); renderSadaqaHistory();
  }
  function renderSadaqaHistory() {
    const total = state.sadaqas.reduce((a,b) => a + b.amount, 0);
    if (els.sadaqaTotal) els.sadaqaTotal.textContent = total;
    if (els.sadaqaCurrency) els.sadaqaCurrency.textContent = t('currency');
    if (!els.sadaqaHistory) return;
    els.sadaqaHistory.innerHTML = '';
    [...state.sadaqas].reverse().slice(0, 10).forEach((s) => {
      const typeObj = sadaqaTypes.find((x) => x.id === s.type); const label = state.lang === 'ar' ? typeObj.labelAr : typeObj.labelEn;
      const div = document.createElement('div'); div.className = 'history-item';
      div.innerHTML = `<div><div class="type">${label}</div><div class="date">${new Date(s.date).toLocaleDateString(state.lang)}</div></div><div class="amount">+${s.amount}</div>`;
      els.sadaqaHistory.appendChild(div);
    });
    updateStats();
  }
  function setupSettings() {
    els.settingLang.addEventListener('change', (e) => setLang(e.target.value));
    els.toggleNotifications.addEventListener('click', () => { state.notificationsEnabled = !state.notificationsEnabled; els.toggleNotifications.classList.toggle('active', state.notificationsEnabled); saveState(); if (state.notificationsEnabled) scheduleDailyNotification(); });
    els.settingUserName.addEventListener('change', (e) => { state.userName = e.target.value.trim(); saveState(); updateProfile(); });
    els.settingQari.addEventListener('change', (e) => { audioPlayer.selectedQari = audioPlayer.qaris.find((q) => q.id === e.target.value) || audioPlayer.qaris[0]; audioPlayer.saveSelectedQari(e.target.value); });
    els.resetDataBtn.addEventListener('click', () => { if (confirm(t('resetConfirm'))) { state = { userName: '', totalVerses: 0, streakDays: 0, lastReadDate: null, dailyVerse: null, dailyReminder: null, readings: [], sadaqas: [], notificationsEnabled: state.notificationsEnabled, lang: state.lang, totalRewards: 0 }; saveState(); pickDailyVerse(); pickDailyReminder(); renderSadaqaHistory(); renderProgressChart(); } });
  }
  function setupLanguage() { els.langBtn.addEventListener('click', () => setLang(state.lang === 'ar' ? 'en' : 'ar')); els.langBtn.textContent = state.lang === 'ar' ? 'EN' : 'AR'; }
  function setupNotifications() { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); }
  function scheduleDailyNotification() {
    if (!('Notification' in window) || !state.notificationsEnabled) return;
    const now = new Date(); let next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    setTimeout(() => { if (state.notificationsEnabled) new Notification(t('notifications'), { body: t('verseTitle'), icon: './icons/icon-192.svg' }); scheduleDailyNotification(); }, next.getTime() - now.getTime());
  }
  function updateStats() {
    if (els.totalVerses) els.totalVerses.textContent = state.totalVerses || 0;
    if (els.streakDays) els.streakDays.textContent = state.streakDays || 0;
    if (els.totalRewards) els.totalRewards.textContent = state.totalRewards || 0;
    if (els.profileName) els.profileName.textContent = state.userName || t('profileName');
    if (els.profilePoints) els.profilePoints.textContent = `${Math.max(state.totalVerses, state.sadaqas.reduce((a,b)=>a+b.amount,0), state.totalRewards)} ${t('points').replace('0 ','')}`;
    const now = new Date();
    const weekly = state.readings.filter((r) => (now - new Date(r.date)) / 86400000 <= 7).reduce((a,b) => a + b.count, 0);
    const monthly = state.readings.filter((r) => { const d = new Date(r.date); return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }).reduce((a,b) => a + b.count, 0);
    if (els.reportWeekly) els.reportWeekly.textContent = weekly;
    if (els.reportMonthly) els.reportMonthly.textContent = monthly;
    if (els.reportTotalSadaqa) els.reportTotalSadaqa.textContent = state.sadaqas.reduce((a,b) => a + b.amount, 0);
    const activeDays = new Set(state.readings.map((r) => r.date)).size;
    if (els.reportDays) els.reportDays.textContent = activeDays;
    if (els.reportList) {
      els.reportList.innerHTML = '';
      state.readings.slice(-10).reverse().forEach((r) => {
        const div = document.createElement('div'); div.className = 'history-item';
        div.innerHTML = `<div><div class="type">${t('versesRead')}</div><div class="date">${new Date(r.date).toLocaleDateString(state.lang)}</div></div><div class="amount">+${r.count}</div>`;
        els.reportList.appendChild(div);
      });
    }
  }
  function updateUI() { updateProfile(); updateStats(); renderSadaqaHistory(); renderProgressChart(); }
  function updateProfile() { if (els.profileName) els.profileName.textContent = state.userName || t('profileName'); }
  function shareSadaqa() {
    const total = state.sadaqas.reduce((a,b) => a + b.amount, 0);
    const text = state.lang === 'ar' ? `تبرعت بـ ${total} ${t('currency')} كصدقة جارية.\n${window.location.href}` : `I donated ${total} ${t('currency')} as Sadaqa Jariya.\n${window.location.href}`;
    shareRewards.shareText('صدقة جارية', text);
  }
  function shareHadith() {
    const hadiths = state.lang === 'ar' ?
      [ 'قال صلى الله عليه وسلم: "لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه".', 'قال صلى الله عليه وسلم: "من صلى عليّ صلاة واحدة صلى الله عليه بها عشرًا".' ] :
      [ 'The Prophet ﷺ said: "None of you truly believes until he loves for his brother what he loves for himself."', 'The Prophet ﷺ said: "Whoever prays one prayer upon me, Allah will pray ten upon him."' ];
    const r = hadiths[Math.floor(Math.random() * hadiths.length)];
    shareRewards.shareText('حديث شريف', r);
  }
  function shareYear() {
    const years = state.lang === 'ar' ?
      [ 'said the Prophet ﷺ: "Each of you is a shepherd and each of you will be asked about his flock."', 'said the Prophet ﷺ: "None of you truly believes until he loves for his brother what he loves for himself."' ] :
      [ 'The Prophet ﷺ said: "Each of you is a shepherd and each of you will be asked about his flock."', 'The Prophet ﷺ said: "None of you truly believes until he loves for his brother what he loves for himself."' ];
    const r = years[Math.floor(Math.random() * years.length)];
    shareRewards.shareText('السنة النبوية', r);
  }
  function showToast(msg) {
    let toast = document.getElementById('toast');
    if (!toast) { toast = document.createElement('div'); toast.id = 'toast'; Object.assign(toast.style, { position:'fixed', bottom:'20px', left:'50%', transform:'translateX(-50%)', background:'#0f172a', color:'#fff', padding:'10px 20px', borderRadius:'10px', zIndex:100, fontSize:'0.9rem', display:'none' }); document.body.appendChild(toast); }
    toast.textContent = msg; toast.style.display = 'block'; setTimeout(() => { toast.style.display = 'none'; }, 2000);
  }
  window.app = { init, showSection, shareVerse: () => shareRewards.shareVerse(), updateStats };
  return { init, showSection };
})();
document.addEventListener('DOMContentLoaded', () => app.init());