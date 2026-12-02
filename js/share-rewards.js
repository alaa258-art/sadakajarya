const shareRewards = (() => {
  let shareCount = 0;

  function init() {
    loadCount();
    updateStats();
  }

  function loadCount() {
    try {
      const raw = localStorage.getItem('sadaqa-jariya-shares');
      if (raw) shareCount = parseInt(raw, 10) || 0;
    } catch (e) { console.error(e); }
  }

  function saveCount() {
    try {
      localStorage.setItem('sadaqa-jariya-shares', String(shareCount));
    } catch (e) { console.error(e); }
  }

  function increment() {
    shareCount++;
    saveCount();
    updateStats();
  }

  function updateStats() {
    const el = document.getElementById('shareCount');
    if (el) el.textContent = shareCount;
    const mult = document.getElementById('rewardMultiplier');
    if (mult) mult.textContent = `×${Math.max(1, Math.floor(shareCount / 5) + 1)}`;
  }

  async function shareText(title, text) {
    increment();
    if (navigator.share) {
      try { await navigator.share({ title, text }); return; } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(text);
      if (typeof app !== 'undefined' && app.showToast) app.showToast('تم نسخ النص للمشاركة');
    } catch (e) {
      prompt('انسخ النص وشاركه:', text);
    }
  }

  function shareVerse() {
    const v = (window.state && window.state.dailyVerse) || null;
    if (!v) return;
    const text = `📖 آية اليوم\n${v.textAr}\n${v.surah} - الآية ${v.ayah}\n${v.translation}\n\nمن تطبيق صدقة جارية`;
    shareText('مشاركة الآية اليومية', text);
  }

  function shareHadith() {
    const text = `🕋 حديث شريف\nعن أبي هريرة رضي الله عنه قال: قال رسول الله صلى الله عليه وسلم: "إذا مات الإنسان انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له".\n\nرواه مسلم\n\nمن تطبيق صدقة جارية`;
    shareText('مشاركة حديث شريف', text);
  }

  function shareDua() {
    const text = `🕌 دعاء مستجاب\nاللهم no deportنا بما فيه صلاح شأننا كله، ولا تكيلنا إلى أنفسنا طرفة عين، ولا إلى الناس.\nاللهم لا تدع لنا ذنبًا إلا غفرته، ولا هما إلا فرجته، ولا دينًا إلا قضيته، ولا مريضًا إلا شفيته، ولا ميتًا إلا رحمته، ولا حاجة من حوائج الدنيا والآخرة هي لك رضا ولنا صلاح إلا قضيتها برحمتك يا أرحم الراحمين.\n\nمن تطبيق صدقة جارية`;
    shareText('مشاركة دعاء مستجاب', text);
  }

  function shareApp() {
    const text = `🕌 تطبيق صدقة جارية\nتطبيق للقرآن الكريم، تتبع التقدم، والأعمال الصالحة، والصدقة الجارية.\nشارك الأجر واجعل التطبيق صدقة جارية لك ولوالديك وأهلك.\n${window.location.href}`;
    shareText('مشاركة التطبيق', text);
  }

  return { init, increment, shareVerse, shareHadith, shareDua, shareApp };
})();
