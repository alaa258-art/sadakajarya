const GOOD_DEEDS = [
  { id: 'sadaqa', icon: '🤲', text: 'تصدق اليوم ولو بملء كف', tip: 'الصدقة تطفئ الخطيئة كما يطفئ الماء النار' },
  { id: 'salam', icon: '☮️', text: 'أفشِ السلام بين الناس', tip: 'لا تدخلون الجنة حتى تؤمنوا، ولا تؤمنوا حتى تحابوا، أفشوا السلام بينكم' },
  { id: 'food', icon: '🍲', text: 'أطعم طعامًا', tip: 'خيركم من أطعم الطعام' },
  { id: 'orphan', icon: '👦', text: 'امسح رأس يتیم', tip: 'أنا وكافل اليتيم في الجنة كهاتين' },
  { id: 'dua', icon: '🕌', text: 'صلي على النبي', tip: 'من صلى علي صلاة واحدة صلى الله عليه بها عشرًا' },
  { id: 'istighfar', icon: '🙏', text: 'استغفر الله 100 مرة', tip: 'من استغفر للمؤمنين والمؤمنات كتب الله له لكل مؤمن ومؤمنة حسنة' }
];

const goodDeeds = (() => {
  let doneDeeds = new Set();

  function init() {
    loadDone();
    renderGrid();
    updateStats();
  }

  function loadDone() {
    try {
      const raw = localStorage.getItem('sadaqa-jariya-deeds');
      if (raw) {
        const arr = JSON.parse(raw);
        doneDeeds = new Set(arr);
      }
    } catch (e) { console.error(e); }
  }

  function saveDone() {
    try {
      localStorage.setItem('sadaqa-jariya-deeds', JSON.stringify([...doneDeeds]));
    } catch (e) { console.error(e); }
  }

  function renderGrid() {
    const container = document.getElementById('deedsGrid');
    const containerFull = document.getElementById('deedsGridFull');
    const today = new Date().toDateString();
    const lastDone = localStorage.getItem('sadaqa-jariya-deeds-date');

    // Reset if new day
    if (lastDone !== today) {
      doneDeeds.clear();
      localStorage.setItem('sadaqa-jariya-deeds-date', today);
    }

    const render = (el) => {
      if (!el) return;
      el.innerHTML = '';
      GOOD_DEEDS.forEach((d) => {
        const btn = document.createElement('button');
        btn.className = `deed-btn ${doneDeeds.has(d.id) ? 'done' : ''}`;
        btn.onclick = () => toggleDeed(d.id);
        btn.innerHTML = `<div style="font-size:2rem">${d.icon}</div>
                         <div style="font-weight:600">${d.text}</div>
                         <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.3rem">${d.tip}</div>`;
        el.appendChild(btn);
      });
    };
    render(container);
    render(containerFull);
    updateProgressBar();
  }

  function updateProgressBar() {
    const bar = document.getElementById('deedsProgressBar');
    const text = document.getElementById('deedsProgressText');
    if (!bar || !text) return;
    const pct = Math.round((doneDeeds.size / GOOD_DEEDS.length) * 100);
    bar.style.width = `${pct}%`;
    text.textContent = `${doneDeeds.size}/${GOOD_DEEDS.length} أعمال مكتملة`;
  }

  function toggleDeed(id) {
    if (doneDeeds.has(id)) {
      doneDeeds.delete(id);
    } else {
      doneDeeds.add(id);
      // Count as reward
      const s = JSON.parse(localStorage.getItem('sadaqa-jariya-state') || '{}');
      s.totalRewards = (s.totalRewards || 0) + 1;
      localStorage.setItem('sadaqa-jariya-state', JSON.stringify(s));
    }
    saveDone();
    renderGrid();
    updateProgressBar();
    if (typeof app !== 'undefined' && app.updateStats) app.updateStats();
  }

  return { init, toggleDeed, doneDeeds };
})();
