/* ─────────────────────────────────────────────────────
   AgentsMap  —  D3.js force-directed orchestration graph
   ───────────────────────────────────────────────────── */
const AgentsMap = {
  simulation: null,
  particleTimer: null,
  logMessages: [],

  init() {
    this.renderMap();
    this.renderRegistry();
    this.initLog();
    this.startLogFeed();
  },

  /* ── Main D3 graph ── */
  renderMap() {
    const container = document.querySelector('.agent-map-wrap');
    if (!container) return;

    // Clear old SVG
    container.innerHTML = '';

    const agents = MockData.agents || [];
    const W = container.clientWidth || 700;
    const H = 420;

    // ── Define nodes: hub + agents
    const nodes = [
      { id: 'hub', label: 'Hub', color: '#f5a623', isHub: true, r: 28 },
      ...agents.map(a => ({ id: a.id, label: a.name.split(' ')[0], color: a.color, isHub: false, r: 22, fullName: a.name, status: a.status }))
    ];

    // ── Links: every agent → hub
    const links = agents.map(a => ({ source: a.id, target: 'hub', id: `${a.id}-hub` }));
    // Add a few cross-agent links for realism
    const crossLinks = [
      { source: 'trend',    target: 'editorial', id: 'trend-editorial' },
      { source: 'editorial',target: 'writer',    id: 'editorial-writer' },
      { source: 'research', target: 'writer',    id: 'research-writer' },
      { source: 'writer',   target: 'media',     id: 'writer-media' },
      { source: 'media',    target: 'layout',    id: 'media-layout' },
      { source: 'layout',   target: 'delivery',  id: 'layout-delivery' },
      { source: 'analytics',target: 'optimizer', id: 'analytics-optimizer' },
    ];
    const allLinks = [...links, ...crossLinks];

    // ── Create SVG
    const svg = d3.select(container)
      .append('svg')
      .attr('id', 'agent-map-svg')
      .attr('width', '100%')
      .attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .style('overflow', 'visible');

    // ── Defs: glow filter + gradients
    const defs = svg.append('defs');

    // Glow filter
    const filter = defs.append('filter').attr('id', 'glow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Hub glow filter (stronger)
    const hubFilter = defs.append('filter').attr('id', 'hub-glow').attr('x', '-80%').attr('y', '-80%').attr('width', '260%').attr('height', '260%');
    hubFilter.append('feGaussianBlur').attr('stdDeviation', '8').attr('result', 'coloredBlur');
    const hubFeMerge = hubFilter.append('feMerge');
    hubFeMerge.append('feMergeNode').attr('in', 'coloredBlur');
    hubFeMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Per-node radial gradients
    nodes.forEach(n => {
      const grad = defs.append('radialGradient')
        .attr('id', `grad-${n.id}`)
        .attr('cx', '40%').attr('cy', '35%').attr('r', '65%');
      grad.append('stop').attr('offset', '0%').attr('stop-color', n.color).attr('stop-opacity', 0.9);
      grad.append('stop').attr('offset', '100%').attr('stop-color', n.color).attr('stop-opacity', 0.25);
    });

    // ── Background subtle grid
    const patternId = 'grid-pat';
    const pattern = defs.append('pattern').attr('id', patternId).attr('width', 40).attr('height', 40).attr('patternUnits', 'userSpaceOnUse');
    pattern.append('path').attr('d','M 40 0 L 0 0 0 40').attr('fill','none').attr('stroke','rgba(255,255,255,0.03)').attr('stroke-width','1');
    svg.append('rect').attr('width', W).attr('height', H).attr('fill', `url(#${patternId})`);

    // ── Force simulation
    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(allLinks).id(d => d.id).distance(d => d.source.isHub || d.target.isHub ? 130 : 170).strength(0.6))
      .force('charge', d3.forceManyBody().strength(-320))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide().radius(d => d.r + 18))
      .force('x', d3.forceX(W / 2).strength(0.04))
      .force('y', d3.forceY(H / 2).strength(0.06));

    this.simulation = simulation;

    // ── Link lines
    const linkGroup = svg.append('g').attr('class', 'links');
    const linkSel = linkGroup.selectAll('line')
      .data(allLinks)
      .enter().append('line')
      .attr('class', 'force-link')
      .attr('stroke', d => {
        const src = nodes.find(n => n.id === (d.source.id || d.source));
        return src ? src.color + '55' : '#ffffff22';
      })
      .attr('stroke-width', d => (d.source === 'hub' || d.target === 'hub' || d.source.isHub || d.target.isHub) ? 1.5 : 1)
      .attr('stroke-dasharray', d => (d.source === 'hub' || d.target === 'hub') ? 'none' : '4 4');

    // ── Particles layer (sits above links, below nodes)
    const particleGroup = svg.append('g').attr('class', 'particles');

    // ── Node groups
    const nodeGroup = svg.append('g').attr('class', 'nodes');
    const nodeSel = nodeGroup.selectAll('g')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'force-node')
      .style('cursor', 'grab')
      .call(
        d3.drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x; d.fy = d.y;
          })
          .on('drag', (event, d) => { d.fx = event.x; d.fy = event.y; })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null; d.fy = null;
          })
      );

    // Outer pulse ring
    nodeSel.append('circle')
      .attr('class', 'pulse-ring')
      .attr('r', d => d.r + 12)
      .attr('fill', 'none')
      .attr('stroke', d => d.color)
      .attr('stroke-width', 1)
      .attr('opacity', 0)
      .each(function(d, i) {
        const el = d3.select(this);
        function pulse() {
          el.attr('r', d.r + 4).attr('opacity', 0.6)
            .transition().duration(1800).ease(d3.easeCubicOut)
            .attr('r', d.r + 22).attr('opacity', 0)
            .on('end', pulse);
        }
        setTimeout(pulse, i * 220);
      });

    // Main circle (gradient fill)
    nodeSel.append('circle')
      .attr('class', 'node-circle')
      .attr('r', d => d.r)
      .attr('fill', d => `url(#grad-${d.id})`)
      .attr('stroke', d => d.color)
      .attr('stroke-width', d => d.isHub ? 2.5 : 1.8)
      .attr('filter', d => d.isHub ? 'url(#hub-glow)' : 'url(#glow)')
      .on('mouseover', function(event, d) {
        d3.select(this).transition().duration(200).attr('r', d.r + 4);
        AgentsMap.showTooltip(event, d);
      })
      .on('mouseout', function(event, d) {
        d3.select(this).transition().duration(200).attr('r', d.r);
        AgentsMap.hideTooltip();
      })
      .on('click', (event, d) => {
        if (!d.isHub) AgentsMap.addLogEntry(d.fullName || d.label + ' Agent', 'Processing data pipeline task');
      });

    // Status dot
    nodeSel.filter(d => !d.isHub).append('circle')
      .attr('class', 'status-dot')
      .attr('r', 4)
      .attr('cx', d => d.r - 5)
      .attr('cy', d => -(d.r - 5))
      .attr('fill', '#34d399')
      .attr('stroke', '#0c0c0e')
      .attr('stroke-width', 1.5);

    // Label text
    nodeSel.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.isHub ? '0.4em' : '0.35em')
      .attr('font-size', d => d.isHub ? '11px' : '9.5px')
      .attr('font-weight', d => d.isHub ? '700' : '500')
      .attr('font-family', 'Syne, sans-serif')
      .attr('fill', '#fff')
      .attr('pointer-events', 'none')
      .text(d => d.isHub ? 'HUB' : d.label);

    // ── Tooltip
    const tooltip = d3.select(container)
      .append('div')
      .attr('class', 'd3-tooltip')
      .style('opacity', 0);

    this._tooltip = tooltip;

    // ── Tick handler
    simulation.on('tick', () => {
      // Clamp nodes within bounds
      nodes.forEach(d => {
        d.x = Math.max(d.r + 10, Math.min(W - d.r - 10, d.x));
        d.y = Math.max(d.r + 10, Math.min(H - d.r - 10, d.y));
      });
      linkSel
        .attr('x1', d => d.source.x).attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
      nodeSel.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // ── Particle animations along links
    this._particleGroup = particleGroup;
    this._allLinks = allLinks;
    this._nodes = nodes;
    this.startParticles();
  },

  showTooltip(event, d) {
    if (!this._tooltip || d.isHub) return;
    this._tooltip
      .html(`
        <div class="tip-name">${d.fullName || d.label}</div>
        <div class="tip-row"><span class="tip-dot" style="background:${d.color}"></span><span class="tip-status">Active · NOMINAL</span></div>
        <div class="tip-hint">Click to log activity</div>
      `)
      .style('opacity', 1)
      .style('left', (event.offsetX + 14) + 'px')
      .style('top', (event.offsetY - 10) + 'px');
  },

  hideTooltip() {
    if (this._tooltip) this._tooltip.style('opacity', 0);
  },

  /* ── Continuous particle data-flow ── */
  startParticles() {
    if (this._particleInterval) clearInterval(this._particleInterval);
    this._particleInterval = setInterval(() => {
      const links = this._allLinks;
      const nodes = this._nodes;
      if (!links || !nodes) return;
      // Pick a random link
      const link = links[Math.floor(Math.random() * links.length)];
      const src = typeof link.source === 'object' ? link.source : nodes.find(n => n.id === link.source);
      const tgt = typeof link.target === 'object' ? link.target : nodes.find(n => n.id === link.target);
      if (!src || !tgt) return;
      const color = src.color || '#f5a623';
      this._animateParticle(src, tgt, color);
    }, 380);
  },

  _animateParticle(src, tgt, color) {
    const g = this._particleGroup;
    if (!g) return;
    const dot = g.append('circle')
      .attr('r', 3.5)
      .attr('fill', color)
      .attr('opacity', 0.9)
      .attr('filter', 'url(#glow)')
      .attr('cx', src.x)
      .attr('cy', src.y);

    dot.transition()
      .duration(900 + Math.random() * 400)
      .ease(d3.easeCubicInOut)
      .attrTween('cx', () => t => src.x + (tgt.x - src.x) * t)
      .attrTween('cy', () => t => src.y + (tgt.y - src.y) * t)
      .attr('opacity', 0)
      .on('end', () => dot.remove());
  },

  /* ── Agent Registry ── */
  renderRegistry() {
    const el = document.getElementById('agent-registry');
    if (!el) return;
    const agents = MockData.agents || [];
    el.innerHTML = agents.map((a, i) => `
      <div class="registry-row" style="--delay:${i * 60}ms">
        <span class="reg-dot" style="background:${a.color}; box-shadow: 0 0 6px ${a.color}88"></span>
        <span class="reg-name">${a.name}</span>
        <span class="reg-tasks">${Math.floor(Math.random() * 12 + 2)} tasks/min</span>
        <span class="reg-status">NOMINAL</span>
      </div>
    `).join('');
  },

  /* ── Activity Log ── */
  initLog() {
    const log = document.getElementById('activity-log');
    if (!log) return;
    const seed = [
      { agent: 'Trend Agent',     msg: 'Detected spike: GPT-5 signals ↑482%' },
      { agent: 'Editorial Agent', msg: 'Topic selected: "GPT-5 Launch Signals"' },
      { agent: 'Research Agent',  msg: 'Scraped 18 sources in 2.3s' },
      { agent: 'Writer Agent',    msg: 'Draft v1 completed — 1,240 words' },
    ];
    seed.forEach((e, i) => {
      setTimeout(() => this.addLogEntry(e.agent, e.msg), i * 400);
    });
  },

  addLogEntry(agent, msg) {
    const log = document.getElementById('activity-log');
    if (!log) return;
    const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const agentData = (MockData.agents || []).find(a => a.name === agent || a.name.startsWith(agent.split(' ')[0]));
    const color = agentData ? agentData.color : '#f5a623';
    const entry = document.createElement('div');
    entry.className = 'log-entry log-entry-new';
    entry.innerHTML = `
      <span class="log-time">${t}</span>
      <span class="log-agent-dot" style="background:${color}"></span>
      <span class="log-agent">${agent}</span>
      <span class="log-msg">${msg}</span>
    `;
    log.prepend(entry);
    setTimeout(() => entry.classList.remove('log-entry-new'), 50);
    // Keep max 20 entries
    while (log.children.length > 20) log.removeChild(log.lastChild);
  },

  startLogFeed() {
    const messages = [
      { agent: 'Analytics Agent',  msg: 'Open rate model retrained — accuracy 94.2%' },
      { agent: 'Optimizer Agent',  msg: 'A/B variant selected: subject line B (+12%)' },
      { agent: 'Delivery Agent',   msg: 'Campaign queued — 12,840 recipients' },
      { agent: 'Media Agent',      msg: 'Generated 3 hero images via SD-XL' },
      { agent: 'Layout Agent',     msg: 'Responsive template rendered in 0.8s' },
      { agent: 'Trend Agent',      msg: 'New signal: "Llama 4 benchmarks" ↑156%' },
      { agent: 'Research Agent',   msg: 'Cross-referenced 6 ArXiv papers' },
      { agent: 'Writer Agent',     msg: 'Headline variants generated: 5 options' },
      { agent: 'Editorial Agent',  msg: 'Quality score: 9.4 / 10 — approved' },
    ];
    let idx = 0;
    setInterval(() => {
      const m = messages[idx % messages.length];
      this.addLogEntry(m.agent, m.msg);
      idx++;
    }, 4000);
  }
};
