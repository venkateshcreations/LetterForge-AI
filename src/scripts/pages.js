const Pages = {
  initDashboard() {
    // Animate KPI counters
    document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const isInt = Number.isInteger(target);
      let current = 0;
      const duration = 1400;
      const start = performance.now();
      const step = (t) => {
        const elapsed = t - start;
        const p = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        current = isInt ? Math.floor(target * eased) : Math.round((target * eased) * 10) / 10;
        el.textContent = isInt ? current.toLocaleString() : current + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = isInt ? target.toLocaleString() : target + suffix;
      };
      requestAnimationFrame(step);
    });

    // Agent grid
    const grid = document.getElementById('agent-grid');
    if (grid) {
      const agents = MockData.agents || [];
      grid.innerHTML = agents.slice(0, 9).map(a => `
        <div class="agent-dot-row">
          <span class="agent-dot" style="background:${a.color}; box-shadow: 0 0 5px ${a.color}66"></span>
          <span class="agent-dot-name">${a.name}</span>
        </div>
      `).join('');
    }

    // Recent issues
    const issues = document.getElementById('recent-issue-list');
    if (issues) {
      const list = MockData.recentIssues || [];
      issues.innerHTML = list.map(i => `
        <div class="issue-row">
          <div>
            <div class="issue-title">${i.title}</div>
            <div class="issue-date">${i.date}</div>
          </div>
          <span class="issue-status">${i.status}</span>
        </div>
      `).join('');
    }

    // Trending now
    const trends = document.getElementById('trend-snap-list');
    if (trends) {
      const list = MockData.trends || [];
      trends.innerHTML = list.map(t => `
        <div class="trend-row" data-trend="${t.title}">
          <span class="trend-row-title">${t.title}</span>
          <span class="trend-row-vel">${t.velocity}</span>
        </div>
      `).join('');
      trends.querySelectorAll('[data-trend]').forEach(el => {
        el.addEventListener('click', () => App.useTrendTopic(el.dataset.trend));
      });
    }

    // Upcoming sends
    const schedule = document.getElementById('schedule-list');
    if (schedule) {
      const list = MockData.schedule || [];
      schedule.innerHTML = list.map(s => `
        <div class="schedule-row">
          <div class="schedule-title">${s.title}</div>
          <div class="schedule-meta">${s.time} · Next: ${s.next}</div>
        </div>
      `).join('');
    }

    Charts.sparkline('sparkline-svg', MockData.barChartData || [72, 75, 78, 82, 79, 84, 86, 88]);
  },
  initTrends() {
    this.renderTrendCards('all');
    const cat = document.getElementById('top-categories');
    if (cat) cat.innerHTML = '<p style="font-size:0.85rem;color:var(--text-muted)">AI · LLMs · Agents</p>';
    const health = document.getElementById('source-health-list');
    if (health) {
      const list = MockData.sourceHealth || [];
      health.innerHTML = list.map(s => `
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.85rem">
          <span>${s.name}</span>
          <span style="color:var(--emerald)">${s.latency}</span>
        </div>
      `).join('');
    }
  },
  renderTrendCards(filter) {
    const grid = document.getElementById('trends-grid');
    if (!grid) return;
    const list = (MockData.trends || []).filter(t => filter === 'all' || t.source.toLowerCase().includes(filter));
    grid.innerHTML = list.map(t => `
      <div class="trend-card" style="cursor:pointer" data-trend="${t.title}">
        <div class="trend-source">${t.source}</div>
        <div class="trend-title">${t.title}</div>
        <div class="trend-meta">Score ${t.score} · ${t.velocity}</div>
      </div>
    `).join('');
    grid.querySelectorAll('[data-trend]').forEach(el => {
      el.addEventListener('click', () => App.useTrendTopic(el.dataset.trend));
    });
  },
  initAutomation() {
    const list = document.getElementById('workflow-list');
    if (list) {
      const wfs = MockData.workflows || [];
      list.innerHTML = wfs.map((w, i) => `
        <div class="workflow-item ${i === 0 ? 'active' : ''}" data-wf="${w.id}">
          <div style="font-weight:600;font-size:0.95rem">${w.name}</div>
          <div style="font-size:0.75rem;color:var(--text-muted)">${w.trigger}</div>
        </div>
      `).join('');
    }
  },
  initAnalytics() {
    const ad = MockData.analyticsData || {};

    // ── Area chart
    Charts.areaChart('area-chart-host', 'area-legend', ad.openRateTrend || []);

    // ── Bar chart
    Charts.barChartD3('bar-chart-host', ad.issuePerf || []);

    // ── Donut
    Charts.donutChart('donut-chart-host', 'device-legend', [
      { label: 'Mobile',  value: 60, color: '#f5a623' },
      { label: 'Desktop', value: 30, color: '#38bdf8' },
      { label: 'Tablet',  value: 10, color: '#a78bfa' },
    ]);

    // ── Funnel
    Charts.funnelChart('funnel-chart-host', [
      { label: 'Sent',    value: 12840, color: '#34d399' },
      { label: 'Opened',  value: 10807, color: '#38bdf8' },
      { label: 'Clicked', value:  4071, color: '#f5a623' },
      { label: 'Replied', value:   642, color: '#a78bfa' },
    ]);

    // ── Radar
    Charts.radarChart('radar-chart-host', ad.radarData || []);

    // ── Forecast
    Charts.forecastChart('forecast-chart-host', ad.subscriberActual || [], ad.subscriberForecast || []);

    // ── A/B Tests
    const ab = document.getElementById('ab-list');
    if (ab) {
      const tests = [
        { name: 'Subject A vs B',     winner: 'A',    lift: '+12%', status: 'Complete', bar: 62 },
        { name: 'Send Time Optimise', winner: '9 AM', lift: '+8%',  status: 'Complete', bar: 54 },
        { name: 'CTA Button Color',   winner: 'Gold', lift: '+5%',  status: 'Running',  bar: 38 },
      ];
      ab.innerHTML = tests.map(t => `
        <div class="ab-row">
          <div class="ab-row-head">
            <span class="ab-name">${t.name}</span>
            <span class="ab-status ${t.status === 'Running' ? 'running' : 'done'}">${t.status}</span>
          </div>
          <div class="ab-bar-track"><div class="ab-bar-fill" style="width:${t.bar}%"></div></div>
          <div class="ab-row-foot"><span class="ab-winner">Winner: ${t.winner}</span><span class="ab-lift">${t.lift}</span></div>
        </div>
      `).join('');
    }

    // ── Top Topics
    const topics = document.getElementById('top-topics-list');
    if (topics) {
      const list = [
        { topic: 'AI Agents',    score: 94, color: '#f5a623' },
        { topic: 'LLMs',         score: 89, color: '#34d399' },
        { topic: 'OpenAI',       score: 87, color: '#38bdf8' },
        { topic: 'Automation',   score: 81, color: '#a78bfa' },
        { topic: 'Multimodal',   score: 76, color: '#fb7185' },
      ];
      topics.innerHTML = list.map(t => `
        <div class="topic-row">
          <span class="topic-name">${t.topic}</span>
          <div class="topic-bar-track"><div class="topic-bar-fill" style="width:${t.score}%;background:${t.color}"></div></div>
          <span class="topic-score" style="color:${t.color}">${t.score}</span>
        </div>
      `).join('');
    }

    // ── Geo
    const geo = document.getElementById('geo-list');
    if (geo) {
      const list = [
        { country: '🇺🇸 United States', pct: 42, color: '#f5a623' },
        { country: '🇬🇧 United Kingdom', pct: 18, color: '#38bdf8' },
        { country: '🇮🇳 India',          pct: 13, color: '#34d399' },
        { country: '🇩🇪 Germany',        pct:  8, color: '#a78bfa' },
        { country: '🇨🇦 Canada',         pct:  6, color: '#fb7185' },
        { country: '🌍 Others',          pct: 13, color: '#64748b' },
      ];
      geo.innerHTML = list.map(g => `
        <div class="geo-row">
          <span class="geo-country">${g.country}</span>
          <div class="geo-bar-track"><div class="geo-bar-fill" style="width:${g.pct}%;background:${g.color}20;border-right:2px solid ${g.color}"></div></div>
          <span class="geo-pct" style="color:${g.color}">${g.pct}%</span>
        </div>
      `).join('');
    }

    // ── Send Streak
    const streak = document.getElementById('streak-host');
    if (streak) {
      const weeks = 8, days = 7;
      const today = new Date();
      let cells = '';
      for (let w = 0; w < weeks; w++) {
        for (let d = 0; d < days; d++) {
          const dayIndex = w * days + d;
          const date = new Date(today); date.setDate(today.getDate() - (weeks * days - dayIndex));
          const sent = Math.random() > 0.35;
          const intensity = sent ? Math.random() * 0.7 + 0.3 : 0;
          cells += `<div class="streak-cell" style="opacity:${sent ? intensity : 0.08};background:${sent ? '#f5a623' : '#333'}" title="${date.toDateString()}"></div>`;
        }
      }
      streak.innerHTML = `
        <div class="streak-label">Last 8 weeks — sending consistency</div>
        <div class="streak-grid">${cells}</div>
        <div class="streak-foot">
          <span class="streak-stat">🔥 12 week streak</span>
          <span class="streak-stat">📬 94% send rate</span>
        </div>
      `;
    }
  },
  initSubscribers() {
    const tbody = document.getElementById('sub-tbody');
    if (tbody) {
      const list = MockData.subscribers || [];
      tbody.innerHTML = list.map(s => `
        <tr><td>${s.name}</td><td>${s.email}</td><td>${s.segment}</td><td>${s.openRate}</td><td>${s.joined}</td><td>${s.status}</td></tr>
      `).join('');
    }
  },
  initSettings() {
    const list = document.getElementById('integration-list');
    if (list) list.innerHTML = `
      <div style="padding:12px;background:var(--surface-2);border-radius:8px;font-size:0.9rem">Connect Stripe, SendGrid, etc.</div>
    `;
    document.querySelectorAll('.s-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.s-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.s-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const panel = document.querySelector(`.s-panel[data-panel="${tab.dataset.tab}"]`);
        if (panel) panel.classList.add('active');
      });
    });
  }
};
