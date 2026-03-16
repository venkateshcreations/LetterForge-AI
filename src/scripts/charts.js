/* ═══════════════════════════════════════════════════════════════
   Charts — D3.js v7 animated chart library for LetterForge AI
   ═══════════════════════════════════════════════════════════════ */
const Charts = {

  /* ─────────────────────── helpers ─────────────────────── */
  _svg(container, w, h, mb) {
    const margin = mb || { top: 16, right: 20, bottom: 36, left: 44 };
    const inner = { w: w - margin.left - margin.right, h: h - margin.top - margin.bottom };
    const svg = d3.select(container).append('svg')
      .attr('width', '100%').attr('height', h)
      .attr('viewBox', `0 0 ${w} ${h}`)
      .style('overflow', 'visible');
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
    return { svg, g, inner, margin };
  },

  _glow(defs, id, blur = 4) {
    const f = defs.append('filter').attr('id', id);
    f.append('feGaussianBlur').attr('stdDeviation', blur).attr('result', 'blur');
    const m = f.append('feMerge');
    m.append('feMergeNode').attr('in', 'blur');
    m.append('feMergeNode').attr('in', 'SourceGraphic');
  },

  /* ─────────────────────── AREA CHART ─────────────────────── */
  areaChart(hostId, legendId, data) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';
    const legend = document.getElementById(legendId);

    const W = host.clientWidth || 760, H = 200;
    const margin = { top: 18, right: 24, bottom: 36, left: 48 };
    const iW = W - margin.left - margin.right;
    const iH = H - margin.top - margin.bottom;

    const series = [
      { key: 'openRate', label: 'Open Rate', color: '#f5a623', values: data },
      { key: 'clickRate', label: 'Click Rate', color: '#38bdf8', values: data.map(d => ({ day: d.day, v: d.v * 0.38 })) },
    ];

    const svg = d3.select(host).append('svg')
      .attr('width', '100%').attr('height', H)
      .attr('viewBox', `0 0 ${W} ${H}`)
      .style('overflow', 'visible');

    const defs = svg.append('defs');
    this._glow(defs, 'area-glow', 6);

    // Gradients
    series.forEach(s => {
      const grad = defs.append('linearGradient').attr('id', `area-grad-${s.key}`)
        .attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
      grad.append('stop').attr('offset', '0%').attr('stop-color', s.color).attr('stop-opacity', 0.35);
      grad.append('stop').attr('offset', '100%').attr('stop-color', s.color).attr('stop-opacity', 0.0);
    });

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear().domain([0, data.length - 1]).range([0, iW]);
    const yScale = d3.scaleLinear().domain([0, 100]).range([iH, 0]);

    // Grid lines
    g.selectAll('.y-grid-line').data(yScale.ticks(4)).enter()
      .append('line')
      .attr('x1', 0).attr('x2', iW)
      .attr('y1', d => yScale(d)).attr('y2', d => yScale(d))
      .attr('stroke', 'rgba(255,255,255,0.05)').attr('stroke-width', 1);

    // Axes
    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).ticks(6).tickFormat(i => {
        const d = data[Math.round(i)];
        return d ? d.label || `D${Math.round(i)+1}` : '';
      }))
      .call(ax => { ax.select('.domain').remove(); ax.selectAll('line').attr('stroke', 'rgba(255,255,255,0.1)'); ax.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '10px'); });

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d => d + '%'))
      .call(ax => { ax.select('.domain').remove(); ax.selectAll('line').remove(); ax.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '10px'); });

    // Area + line per series
    series.forEach(s => {
      const areaGen = d3.area()
        .x((_, i) => xScale(i)).y0(iH).y1(d => yScale(d.v))
        .curve(d3.curveCatmullRom.alpha(0.5));
      const lineGen = d3.line()
        .x((_, i) => xScale(i)).y(d => yScale(d.v))
        .curve(d3.curveCatmullRom.alpha(0.5));

      g.append('path').datum(s.values)
        .attr('fill', `url(#area-grad-${s.key})`).attr('d', areaGen);

      const linePath = g.append('path').datum(s.values)
        .attr('fill', 'none').attr('stroke', s.color).attr('stroke-width', 2.2)
        .attr('filter', 'url(#area-glow)').attr('d', lineGen);

      // Animate line draw
      const len = linePath.node().getTotalLength();
      linePath.attr('stroke-dasharray', len).attr('stroke-dashoffset', len)
        .transition().duration(1600).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0);

      // Dots at data points
      g.selectAll(`.dot-${s.key}`).data(s.values).enter().append('circle')
        .attr('cx', (_, i) => xScale(i)).attr('cy', d => yScale(d.v))
        .attr('r', 0).attr('fill', s.color).attr('stroke', '#0c0c0e').attr('stroke-width', 1.5)
        .transition().delay((_, i) => i * 50 + 800).duration(300)
        .attr('r', 3.5);
    });

    // Tooltip crosshair
    const tooltip = d3.select(host).append('div').attr('class', 'd3-tooltip').style('opacity', 0);
    const vLine = g.append('line').attr('y1', 0).attr('y2', iH)
      .attr('stroke', 'rgba(255,255,255,0.15)').attr('stroke-width', 1).attr('stroke-dasharray', '4 3').style('display', 'none');

    svg.append('rect').attr('x', margin.left).attr('y', margin.top)
      .attr('width', iW).attr('height', iH).attr('fill', 'transparent')
      .on('mousemove', function(event) {
        const [mx] = d3.pointer(event, g.node());
        const idx = Math.round(xScale.invert(mx));
        const d = data[Math.max(0, Math.min(data.length - 1, idx))];
        if (!d) return;
        vLine.style('display', null).attr('x1', xScale(idx)).attr('x2', xScale(idx));
        tooltip.style('opacity', 1)
          .html(`<div class="tip-name">Day ${idx + 1}</div><div class="tip-row"><span class="tip-dot" style="background:#f5a623"></span><span class="tip-status">Open ${d.v.toFixed(1)}%</span></div><div class="tip-row"><span class="tip-dot" style="background:#38bdf8"></span><span class="tip-status">Click ${(d.v * 0.38).toFixed(1)}%</span></div>`)
          .style('left', (event.offsetX + 12) + 'px').style('top', (event.offsetY - 40) + 'px');
      })
      .on('mouseleave', () => { tooltip.style('opacity', 0); vLine.style('display', 'none'); });

    // Legend
    if (legend) {
      legend.innerHTML = series.map(s => `
        <div class="chart-legend-item"><span class="legend-swatch" style="background:${s.color}"></span>${s.label}</div>
      `).join('');
    }
  },

  /* ─────────────────────── BAR CHART ─────────────────────── */
  barChartD3(hostId, data) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';

    const W = host.clientWidth || 440, H = 180;
    const margin = { top: 12, right: 12, bottom: 40, left: 36 };
    const iW = W - margin.left - margin.right;
    const iH = H - margin.top - margin.bottom;

    const svg = d3.select(host).append('svg')
      .attr('width', '100%').attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);

    const defs = svg.append('defs');
    const grad = defs.append('linearGradient').attr('id', 'bar-grad').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#f5a623');
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#f5a62355');
    this._glow(defs, 'bar-glow', 5);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleBand().domain(data.map((_, i) => i)).range([0, iW]).padding(0.25);
    const yScale = d3.scaleLinear().domain([0, d3.max(data, d => d.v)]).range([iH, 0]);

    g.selectAll('.y-grid').data(yScale.ticks(4)).enter().append('line')
      .attr('x1', 0).attr('x2', iW).attr('y1', d => yScale(d)).attr('y2', d => yScale(d))
      .attr('stroke', 'rgba(255,255,255,0.05)').attr('stroke-width', 1);

    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).tickFormat(i => data[i]?.label || ''))
      .call(ax => { ax.select('.domain').remove(); ax.selectAll('line').remove(); ax.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '9px'); });

    g.append('g')
      .call(d3.axisLeft(yScale).ticks(4).tickFormat(d => d + '%'))
      .call(ax => { ax.select('.domain').remove(); ax.selectAll('line').remove(); ax.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '9px'); });

    const bars = g.selectAll('rect').data(data).enter().append('rect')
      .attr('x', (_, i) => xScale(i)).attr('width', xScale.bandwidth())
      .attr('rx', 3).attr('fill', 'url(#bar-grad)').attr('filter', 'url(#bar-glow)')
      .attr('y', iH).attr('height', 0);

    bars.transition().duration(900).delay((_, i) => i * 45).ease(d3.easeBackOut.overshoot(0.8))
      .attr('y', d => yScale(d.v)).attr('height', d => iH - yScale(d.v));

    // Value labels
    bars.each(function(d, i) {
      d3.select(g.node()).append('text')
        .attr('x', xScale(i) + xScale.bandwidth() / 2).attr('y', yScale(d.v) - 4)
        .attr('text-anchor', 'middle').attr('font-size', '8px').attr('fill', 'rgba(255,255,255,0.5)')
        .text(d.v + '%').style('opacity', 0)
        .transition().delay(i * 45 + 900).duration(300).style('opacity', 1);
    });
  },

  /* ─────────────────────── DONUT CHART ─────────────────────── */
  donutChart(hostId, legendId, data) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';

    const size = 160, r = 60, innerR = 40;
    const svg = d3.select(host).append('svg')
      .attr('width', size).attr('height', size)
      .attr('viewBox', `0 0 ${size} ${size}`)
      .style('display', 'block').style('margin', '0 auto');

    const defs = svg.append('defs');
    this._glow(defs, 'donut-glow', 6);

    const g = svg.append('g').attr('transform', `translate(${size/2},${size/2})`);
    const pie = d3.pie().value(d => d.value).sort(null).padAngle(0.03);
    const arc = d3.arc().innerRadius(innerR).outerRadius(r).cornerRadius(3);
    const arcHover = d3.arc().innerRadius(innerR).outerRadius(r + 6).cornerRadius(3);

    const arcs = g.selectAll('path').data(pie(data)).enter().append('path')
      .attr('fill', d => d.data.color).attr('filter', 'url(#donut-glow)')
      .attr('d', d3.arc().innerRadius(innerR).outerRadius(0).cornerRadius(3)(pie(data)[0]));

    arcs.transition().duration(900).delay((_, i) => i * 120).ease(d3.easeBackOut)
      .attrTween('d', function(d) {
        const itp = d3.interpolate({ startAngle: d.startAngle, endAngle: d.startAngle }, d);
        return t => arc(itp(t));
      });

    arcs.on('mouseover', function(_, d) { d3.select(this).transition().duration(180).attr('d', arcHover(d)); })
        .on('mouseout', function(_, d) { d3.select(this).transition().duration(180).attr('d', arc(d)); });

    // Center label
    g.append('text').attr('text-anchor', 'middle').attr('dy', '-0.2em')
      .attr('font-size', '16px').attr('font-weight', '700').attr('fill', '#fff').text('12.8k');
    g.append('text').attr('text-anchor', 'middle').attr('dy', '1.1em')
      .attr('font-size', '9px').attr('fill', 'rgba(255,255,255,0.45)').text('opens');

    // Legend
    const legend = document.getElementById(legendId);
    if (legend) {
      legend.innerHTML = data.map(d => `
        <div class="leg-item"><span class="leg-dot" style="background:${d.color}"></span><span>${d.label} ${d.value}%</span></div>
      `).join('');
    }
  },

  /* ─────────────────────── FUNNEL CHART ─────────────────────── */
  funnelChart(hostId, data) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';

    const W = host.clientWidth || 300, H = 180;
    const svg = d3.select(host).append('svg')
      .attr('width', '100%').attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);

    const defs = svg.append('defs');
    this._glow(defs, 'funnel-glow', 5);

    const barH = (H - 20) / data.length - 8;
    const maxV = data[0].value;

    data.forEach((d, i) => {
      const barW = (d.value / maxV) * (W - 90);
      const x = (W - 90 - barW) / 2;
      const y = i * (barH + 8) + 10;

      const grad = defs.append('linearGradient').attr('id', `funnel-grad-${i}`)
        .attr('x1', 0).attr('y1', 0).attr('x2', 1).attr('y2', 0);
      grad.append('stop').attr('offset', '0%').attr('stop-color', d.color).attr('stop-opacity', 0.4);
      grad.append('stop').attr('offset', '50%').attr('stop-color', d.color).attr('stop-opacity', 0.95);
      grad.append('stop').attr('offset', '100%').attr('stop-color', d.color).attr('stop-opacity', 0.4);

      const rect = svg.append('rect')
        .attr('x', x).attr('y', y).attr('height', barH).attr('rx', 4)
        .attr('fill', `url(#funnel-grad-${i})`).attr('filter', 'url(#funnel-glow)')
        .attr('width', 0);

      rect.transition().duration(800).delay(i * 130).ease(d3.easeBackOut)
        .attr('x', (W - 90 - barW) / 2 + 0).attr('width', barW);

      svg.append('text').attr('x', W - 85).attr('y', y + barH / 2 + 4)
        .attr('font-size', '10px').attr('fill', 'rgba(255,255,255,0.55)')
        .text(d.label).style('opacity', 0)
        .transition().delay(i * 130 + 600).duration(300).style('opacity', 1);

      svg.append('text').attr('x', W - 4).attr('y', y + barH / 2 + 4)
        .attr('text-anchor', 'end').attr('font-size', '10px').attr('font-weight', '600').attr('fill', d.color)
        .text(d.value.toLocaleString()).style('opacity', 0)
        .transition().delay(i * 130 + 600).duration(300).style('opacity', 1);
    });
  },

  /* ─────────────────────── RADAR CHART ─────────────────────── */
  radarChart(hostId, data) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';

    const size = Math.min(host.clientWidth || 300, 280);
    const cx = size / 2, cy = size / 2, r = size / 2 - 40;
    const n = data.length;

    const svg = d3.select(host).append('svg')
      .attr('width', '100%').attr('height', size)
      .attr('viewBox', `0 0 ${size} ${size}`)
      .style('display', 'block').style('margin', '0 auto');

    const defs = svg.append('defs');
    this._glow(defs, 'radar-glow', 8);

    const grad = defs.append('radialGradient').attr('id', 'radar-fill-grad').attr('cx', '50%').attr('cy', '50%').attr('r', '50%');
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#f5a623').attr('stop-opacity', 0.4);
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#f5a623').attr('stop-opacity', 0.05);

    const angle = i => (i * 2 * Math.PI / n) - Math.PI / 2;
    const coord = (i, val) => ({
      x: cx + r * (val / 100) * Math.cos(angle(i)),
      y: cy + r * (val / 100) * Math.sin(angle(i))
    });

    // Grid rings
    [20, 40, 60, 80, 100].forEach(pct => {
      const pts = data.map((_, i) => coord(i, pct));
      svg.append('polygon')
        .attr('points', pts.map(p => `${p.x},${p.y}`).join(' '))
        .attr('fill', 'none').attr('stroke', 'rgba(255,255,255,0.06)').attr('stroke-width', 1);
    });

    // Axes
    data.forEach((d, i) => {
      const end = coord(i, 100);
      svg.append('line').attr('x1', cx).attr('y1', cy).attr('x2', end.x).attr('y2', end.y)
        .attr('stroke', 'rgba(255,255,255,0.08)').attr('stroke-width', 1);
      const label = coord(i, 115);
      svg.append('text').attr('x', label.x).attr('y', label.y)
        .attr('text-anchor', 'middle').attr('dominant-baseline', 'middle')
        .attr('font-size', '10px').attr('fill', 'rgba(255,255,255,0.5)').text(d.label);
    });

    // Data polygon
    const pts = data.map((d, i) => coord(i, 0));
    const poly = svg.append('polygon')
      .attr('points', pts.map(p => `${p.x},${p.y}`).join(' '))
      .attr('fill', 'url(#radar-fill-grad)')
      .attr('stroke', '#f5a623').attr('stroke-width', 2)
      .attr('filter', 'url(#radar-glow)');

    const finalPts = data.map((d, i) => coord(i, d.value));
    poly.transition().duration(1200).ease(d3.easeCubicOut)
      .attr('points', finalPts.map(p => `${p.x},${p.y}`).join(' '));

    // Data dots
    finalPts.forEach((p, i) => {
      svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 4)
        .attr('fill', '#f5a623').attr('stroke', '#0c0c0e').attr('stroke-width', 1.5)
        .transition().duration(1200).delay(i * 80).ease(d3.easeCubicOut)
        .attr('cx', p.x).attr('cy', p.y);
    });
  },

  /* ─────────────────────── FORECAST / LINE WITH BAND ─────────────────────── */
  forecastChart(hostId, actual, forecast) {
    const host = document.getElementById(hostId);
    if (!host) return;
    host.innerHTML = '';

    const W = host.clientWidth || 440, H = 180;
    const margin = { top: 12, right: 20, bottom: 36, left: 48 };
    const iW = W - margin.left - margin.right;
    const iH = H - margin.top - margin.bottom;

    const svg = d3.select(host).append('svg')
      .attr('width', '100%').attr('height', H).attr('viewBox', `0 0 ${W} ${H}`);

    const defs = svg.append('defs');
    this._glow(defs, 'forecast-glow', 6);

    const bandGrad = defs.append('linearGradient').attr('id', 'band-grad').attr('x1',0).attr('y1',0).attr('x2',0).attr('y2',1);
    bandGrad.append('stop').attr('offset','0%').attr('stop-color','#a78bfa').attr('stop-opacity',0.25);
    bandGrad.append('stop').attr('offset','100%').attr('stop-color','#a78bfa').attr('stop-opacity',0.03);

    const allData = [...actual, ...forecast];
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3.scaleLinear().domain([0, allData.length - 1]).range([0, iW]);
    const yScale = d3.scaleLinear().domain([d3.min(allData, d => d.lo ?? d.v) - 5, d3.max(allData, d => d.hi ?? d.v) + 5]).range([iH, 0]);

    // Grid
    g.selectAll('.y-grid').data(yScale.ticks(4)).enter().append('line')
      .attr('x1', 0).attr('x2', iW).attr('y1', d => yScale(d)).attr('y2', d => yScale(d))
      .attr('stroke', 'rgba(255,255,255,0.05)').attr('stroke-width', 1);

    // Axes
    g.append('g').attr('transform', `translate(0,${iH})`)
      .call(d3.axisBottom(xScale).ticks(5).tickFormat(i => {
        const d = allData[Math.round(i)]; return d ? d.label || '' : '';
      }))
      .call(ax => { ax.select('.domain').remove(); ax.selectAll('line').remove(); ax.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '9px'); });

    g.append('g').call(d3.axisLeft(yScale).ticks(4).tickFormat(d => (d/1000).toFixed(0)+'k'))
      .call(ax => { ax.select('.domain').remove(); ax.selectAll('line').remove(); ax.selectAll('text').attr('fill', 'rgba(255,255,255,0.4)').attr('font-size', '9px'); });

    // Confidence band
    const aOffset = actual.length - 1;
    const bandArea = d3.area()
      .x((_, i) => xScale(i + aOffset)).y0(d => yScale(d.lo)).y1(d => yScale(d.hi))
      .curve(d3.curveCatmullRom.alpha(0.5));
    g.append('path').datum(forecast).attr('fill', 'url(#band-grad)').attr('d', bandArea);

    // Divider line
    g.append('line')
      .attr('x1', xScale(aOffset)).attr('x2', xScale(aOffset))
      .attr('y1', 0).attr('y2', iH)
      .attr('stroke', 'rgba(255,255,255,0.15)').attr('stroke-dasharray', '4 3').attr('stroke-width', 1);

    g.append('text').attr('x', xScale(aOffset) + 4).attr('y', 10)
      .attr('font-size', '9px').attr('fill', 'rgba(255,255,255,0.3)').text('Forecast →');

    // Actual line
    const lineAct = d3.line().x((_, i) => xScale(i)).y(d => yScale(d.v)).curve(d3.curveCatmullRom.alpha(0.5));
    const actPath = g.append('path').datum(actual)
      .attr('fill', 'none').attr('stroke', '#34d399').attr('stroke-width', 2.2)
      .attr('filter', 'url(#forecast-glow)').attr('d', lineAct);
    const len1 = actPath.node().getTotalLength();
    actPath.attr('stroke-dasharray', len1).attr('stroke-dashoffset', len1)
      .transition().duration(1200).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0);

    // Forecast line
    const forecastLine = d3.line().x((_, i) => xScale(i + aOffset)).y(d => yScale(d.v)).curve(d3.curveCatmullRom.alpha(0.5));
    const forePath = g.append('path').datum(forecast)
      .attr('fill', 'none').attr('stroke', '#a78bfa').attr('stroke-width', 2)
      .attr('stroke-dasharray', '6 3').attr('filter', 'url(#forecast-glow)').attr('d', forecastLine);
    const len2 = forePath.node().getTotalLength();
    forePath.attr('stroke-dashoffset', len2)
      .transition().duration(1000).delay(1200).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0);
  },

  /* ─────────────────────── SPARKLINE (dashboard) ─────────────────────── */
  sparkline(id, data) {
    const svg = document.getElementById(id);
    if (!svg || !data?.length) return;
    const w = 400, h = 100;
    const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
    const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 10)}`).join(' ');
    svg.innerHTML = `
      <defs>
        <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f5a623" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#f5a623" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon fill="url(#spark-grad)" points="0,${h} ${pts} ${w},${h}"/>
      <polyline fill="none" stroke="#f5a623" stroke-width="2" stroke-linecap="round" points="${pts}"/>
    `;
  },

  /* kept for compat */
  barChart(id) { /* noop — replaced by barChartD3 */ }
};
