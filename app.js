/* ================================================================
   LetterForge AI — Main Application
   ================================================================ */

const App = {

  currentPage: 'dashboard',

  pageMap: {
    dashboard:   { label: 'Dashboard',      init: () => Pages.initDashboard()   },
    studio:      { label: 'AI Studio',      init: () => App.initStudio()        },
    trends:      { label: 'Trend Intel',    init: () => Pages.initTrends()      },
    agents:      { label: 'Agent Network',  init: () => AgentsMap.init()        },
    automation:  { label: 'Automation',     init: () => Pages.initAutomation()  },
    analytics:   { label: 'Analytics',      init: () => Pages.initAnalytics()   },
    subscribers: { label: 'Subscribers',    init: () => Pages.initSubscribers() },
    settings:    { label: 'Settings',       init: () => Pages.initSettings()    },
  },

  // ── Router ────────────────────────────────────────────────── //
  navigate(pageId) {
    if (!this.pageMap[pageId]) return;
    if (this.currentPage === pageId) return;

    // Deactivate old
    const oldPage = document.getElementById(`pg-${this.currentPage}`);
    if (oldPage) oldPage.classList.remove('active');
    document.querySelector(`[data-page="${this.currentPage}"]`)?.classList.remove('active');

    // Activate new
    const newPage = document.getElementById(`pg-${pageId}`);
    if (newPage) newPage.classList.add('active');
    document.querySelector(`[data-page="${pageId}"]`)?.classList.add('active');

    // Breadcrumb
    const bc = document.getElementById('bc-current');
    if (bc) bc.textContent = this.pageMap[pageId].label;

    this.currentPage = pageId;

    // Init page
    const initFn = this.pageMap[pageId].init;
    if (initFn) {
      try { initFn(); } catch (e) { console.warn('Page init error:', e); }
    }

    // Close mobile sidebar
    if (window.innerWidth <= 768) {
      document.getElementById('sidebar')?.classList.remove('open');
    }
  },

  // ── Navigation wiring ─────────────────────────────────────── //
  wireNav() {
    // Sidebar links
    document.querySelectorAll('[data-page]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(link.dataset.page);
      });
    });

    // data-nav shortcuts (buttons inside pages)
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.navigate(btn.dataset.nav);
      });
    });

    // Hamburger / mobile menu
    document.getElementById('menu-toggle')?.addEventListener('click', () => {
      const sidebar = document.getElementById('sidebar');
      const shell   = document.getElementById('app');
      sidebar?.classList.toggle('open');
      shell?.classList.toggle('sidebar-collapsed');
    });
  },

  // ── Studio ────────────────────────────────────────────────── //
  initStudio() {
    Utils.initAudienceChips();
    Utils.initChannelCards();
    Utils.initPreviewTabs();

    // Run pipeline btn
    document.getElementById('studio-run-btn')?.addEventListener('click', () => {
      Pipeline.start();
    });

    // Save draft btn
    document.getElementById('save-draft-btn')?.addEventListener('click', () => {
      Utils.toast('Draft Saved', 'Your configuration has been saved.', 'success');
    });

    // AI suggest topic
    document.getElementById('suggest-btn')?.addEventListener('click', () => {
      const btn = document.getElementById('suggest-btn');
      if (btn) btn.classList.add('spinning');
      setTimeout(() => {
        if (btn) btn.classList.remove('spinning');
        const topics = MockData.suggestedTopics;
        const suggestion = topics[Math.floor(Math.random() * topics.length)];
        const input = document.getElementById('topic-input');
        if (input) {
          input.value = suggestion;
          input.focus();
        }
        Utils.toast('Topic Suggested', 'AI picked a trending topic for you!', 'info');
      }, 1200);
    });
  },

  // ── Global quick-generate ─────────────────────────────────── //
  wireQuickGenerate() {
    document.getElementById('quick-generate-btn')?.addEventListener('click', () => {
      this.navigate('studio');
      setTimeout(() => {
        const topics = MockData.suggestedTopics;
        const suggestion = topics[Math.floor(Math.random() * topics.length)];
        const input = document.getElementById('topic-input');
        if (input) input.value = suggestion;
        Utils.toast('Quick Generate', 'Topic loaded. Press Run Pipeline to start!', 'info');
      }, 300);
    });
  },

  // ── Notifications ─────────────────────────────────────────── //
  wireNotifications() {
    document.getElementById('notif-btn')?.addEventListener('click', () => {
      Utils.openModal(`
        <h2 class="modal-title">Notifications</h2>
        <p class="modal-subtitle">Recent activity from your agent network</p>
        <div style="display:flex;flex-direction:column;gap:12px">
          ${[
            { icon: '✓', color: 'var(--emerald)', title: 'Pipeline complete', msg: 'Issue #18 delivered to 12,840 subscribers', time: '14:15' },
            { icon: '★', color: 'var(--accent)',  title: 'A/B Test Winner', msg: 'Subject line A wins with 91.2% open rate', time: '14:19' },
            { icon: '↑', color: 'var(--sky)',     title: 'Trend Alert', msg: 'GPT-5 velocity breach: ↑482% in 2 hours', time: '13:58' },
            { icon: '+', color: 'var(--violet)',  title: 'New Subscribers', msg: '+312 new subscribers this week', time: '12:00' },
          ].map(n => `
            <div style="display:flex;gap:12px;padding:12px;background:var(--surface-2);border-radius:10px;border:1px solid var(--border-soft)">
              <div style="width:32px;height:32px;border-radius:50%;background:${n.color}20;display:grid;place-items:center;color:${n.color};font-size:14px;flex-shrink:0">${n.icon}</div>
              <div style="flex:1">
                <div style="font-family:var(--font-display);font-size:13px;font-weight:600">${n.title}</div>
                <div style="font-family:var(--font-mono);font-size:11px;color:var(--text-muted);margin-top:3px">${n.msg}</div>
              </div>
              <div style="font-family:var(--font-mono);font-size:10px;color:var(--text-muted);flex-shrink:0">${n.time}</div>
            </div>
          `).join('')}
        </div>
      `);
      // Remove pip after viewing
      document.querySelector('.notif-pip')?.remove();
    });
  },

  // ── Agents page controls ──────────────────────────────────── //
  wireAgentControls() {
    document.getElementById('restart-all-btn')?.addEventListener('click', () => {
      Utils.toast('Agents Restarting', 'All 9 agents are reinitializing...', 'warning');
      setTimeout(() => Utils.toast('Agents Ready', 'All systems nominal.', 'success'), 2500);
    });

    document.getElementById('deploy-btn')?.addEventListener('click', () => {
      Utils.toast('Config Deployed', 'Agent configuration updated successfully.', 'success');
    });

    document.getElementById('clear-log-btn')?.addEventListener('click', () => {
      const log = document.getElementById('activity-log');
      if (log) log.innerHTML = '';
    });
  },

  // ── Automation controls ───────────────────────────────────── //
  wireAutomationControls() {
    document.getElementById('new-workflow-btn')?.addEventListener('click', () => {
      Utils.openModal(`
        <h2 class="modal-title">New Workflow</h2>
        <p class="modal-subtitle">Define your autonomous newsletter pipeline</p>
        <div style="display:flex;flex-direction:column;gap:16px">
          <div>
            <label style="font-family:var(--font-mono);font-size:10px;letter-spacing:.1em;color:var(--text-muted);display:block;margin-bottom:8px">WORKFLOW NAME</label>
            <input type="text" class="config-input" placeholder="e.g. Weekly AI Digest" style="width:100%" />
          </div>
          <div>
            <label style="font-family:var(--font-mono);font-size:10px;letter-spacing:.1em;color:var(--text-muted);display:block;margin-bottom:8px">TRIGGER</label>
            <select class="config-select" style="width:100%">
              <option>Every Monday at 9:00 AM</option>
              <option>Every Wednesday at 2:00 PM</option>
              <option>Every Friday at 10:00 AM</option>
              <option>Trend spike &gt; 300% velocity</option>
              <option>Custom schedule...</option>
            </select>
          </div>
          <div>
            <label style="font-family:var(--font-mono);font-size:10px;letter-spacing:.1em;color:var(--text-muted);display:block;margin-bottom:8px">AUDIENCE</label>
            <select class="config-select" style="width:100%">
              <option>Developers</option><option>Founders</option><option>Marketers</option><option>General</option>
            </select>
          </div>
          <button class="btn-primary" style="width:100%;justify-content:center" onclick="Utils.closeModal();Utils.toast('Workflow Created','Your new workflow is ready to configure.','success')">
            Create Workflow
          </button>
        </div>
      `);
    });

    document.getElementById('wf-toggle-btn')?.addEventListener('click', function() {
      const isActive = this.textContent === 'Pause';
      this.textContent = isActive ? 'Resume' : 'Pause';
      Utils.toast(isActive ? 'Workflow Paused' : 'Workflow Resumed',
        isActive ? 'Automation has been paused.' : 'Automation is now running.', 'info');
    });

    document.getElementById('wf-run-now-btn')?.addEventListener('click', () => {
      Utils.toast('Workflow Triggered', 'Running the workflow now — agents dispatched.', 'success');
    });
  },

  // ── Settings save ─────────────────────────────────────────── //
  wireSettingsControls() {
    document.getElementById('save-settings-btn')?.addEventListener('click', () => {
      Utils.toast('Settings Saved', 'Your configuration has been updated.', 'success');
    });
  },

  // ── Trend filters ─────────────────────────────────────────── //
  wireTrendFilters() {
    document.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        if (document.getElementById('pg-trends')?.classList.contains('active')) {
          Pages.renderTrendCards(pill.dataset.filter);
        }
      });
    });
  },

  // ── Use trend topic shortcut ──────────────────────────────── //
  useTrendTopic(name) {
    this.navigate('studio');
    setTimeout(() => {
      const input = document.getElementById('topic-input');
      if (input) {
        input.value = name;
        input.focus();
      }
      Utils.toast('Topic Loaded', `"${name}" is ready in AI Studio.`, 'success');
    }, 200);
  },

  // ── Analytics range ───────────────────────────────────────── //
  wireAnalyticsRange() {
    document.querySelectorAll('.range-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (document.getElementById('pg-analytics')?.classList.contains('active')) {
          Charts.barChart('bar-chart-svg', MockData.barChartData);
          Utils.toast('Range Updated', `Showing ${btn.dataset.range} data.`, 'info');
        }
      });
    });
  },

  // ── Trends refresh ────────────────────────────────────────── //
  wireRefreshTrends() {
    document.getElementById('refresh-trends-btn')?.addEventListener('click', function() {
      this.querySelector('svg')?.classList.add('spinning');
      Utils.toast('Refreshing Trends', 'Scanning 40+ sources...', 'info');
      setTimeout(() => {
        this.querySelector('svg')?.classList.remove('spinning');
        Pages.renderTrendCards('all');
        Utils.toast('Trends Updated', '10 fresh trends loaded.', 'success');
      }, 1800);
    });
  },

  // ── Init all ──────────────────────────────────────────────── //
  init() {
    this.wireNav();
    this.wireQuickGenerate();
    this.wireNotifications();
    this.wireAgentControls();
    this.wireAutomationControls();
    this.wireSettingsControls();
    this.wireTrendFilters();
    this.wireAnalyticsRange();
    this.wireRefreshTrends();

    // Init starting page
    this.pageMap['dashboard'].init();

    // Duplicate ticker content for seamless loop
    const ticker = document.getElementById('ticker-inner');
    if (ticker) {
      const clone = ticker.innerHTML;
      ticker.innerHTML = clone + clone;
    }

    // Stagger animation on initial load
    document.querySelectorAll('.kpi-card, .card').forEach((el, i) => {
      el.style.animationDelay = `${i * 30}ms`;
    });

    console.log('%cLetterForge AI v2 🚀', 'color:#f5a623;font-family:monospace;font-size:18px;font-weight:bold');
    console.log('%c9 agents active · Autonomous newsletter engine ready', 'color:#9090a8;font-family:monospace;font-size:12px');
  },
};

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
