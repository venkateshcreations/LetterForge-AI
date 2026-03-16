const Pipeline = {
  async start() {
    const steps = document.querySelectorAll('.pipe-step');
    const chip = document.getElementById('pipeline-chip');
    const log = document.getElementById('pipeline-log');
    if (!steps.length || !chip || !log) return;

    chip.textContent = 'Running';
    chip.className = 'status-chip amber';
    log.innerHTML = '<p class="log-line">Pipeline started...</p>';

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      step.querySelector('.step-status')?.classList.remove('idle', 'done');
      step.querySelector('.step-status')?.classList.add('running');
      step.querySelector('.step-status').textContent = 'Running';

      const agent = step.querySelector('.step-agent')?.textContent || 'Agent';
      log.innerHTML += `<p class="log-line">${agent} processing...</p>`;
      log.scrollTop = log.scrollHeight;

      await new Promise(r => setTimeout(r, 800));

      step.querySelector('.step-status')?.classList.remove('running');
      step.querySelector('.step-status')?.classList.add('done');
      step.querySelector('.step-status').textContent = 'Done';
      log.innerHTML += `<p class="log-line" style="color:var(--emerald)">✓ Step ${i + 1} complete</p>`;
      log.scrollTop = log.scrollHeight;
    }

    chip.textContent = 'Complete';
    chip.className = 'status-chip green';
    log.innerHTML += '<p class="log-line" style="color:var(--emerald)">Pipeline complete. Newsletter ready.</p>';
    Utils.toast('Pipeline Complete', 'Your newsletter has been generated!', 'success');
  }
};
