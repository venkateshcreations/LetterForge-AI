let _modalEscapeHandler = null;

const Utils = {
  toast(title, msg, type = 'info') {
    const c = document.getElementById('toast-container');
    if (!c) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div style="font-weight:600;margin-bottom:4px">${title}</div><div style="font-size:0.85rem;color:var(--text-secondary)">${msg}</div>`;
    c.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  },
  openModal(html) {
    const body = document.getElementById('modal-body');
    const backdrop = document.getElementById('modal-backdrop');
    if (body) body.innerHTML = html;
    if (backdrop) { backdrop.hidden = false; backdrop.removeAttribute('hidden'); }
    _modalEscapeHandler = (e) => { if (e.key === 'Escape') Utils.closeModal(); };
    document.addEventListener('keydown', _modalEscapeHandler);
    document.getElementById('modal-close-btn')?.addEventListener('click', Utils.closeModal, { once: true });
    backdrop?.addEventListener('click', (e) => { if (e.target === backdrop) Utils.closeModal(); }, { once: true });
  },
  closeModal() {
    if (_modalEscapeHandler) {
      document.removeEventListener('keydown', _modalEscapeHandler);
      _modalEscapeHandler = null;
    }
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) { backdrop.hidden = true; backdrop.setAttribute('hidden', ''); }
  },
  initAudienceChips() {
    document.querySelectorAll('.aud-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.aud-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      });
    });
  },
  initChannelCards() {
    document.querySelectorAll('.channel-card').forEach(card => {
      card.addEventListener('click', () => {
        const cb = card.querySelector('input[type=checkbox]');
        if (cb) { cb.checked = !cb.checked; card.classList.toggle('active', cb.checked); }
      });
    });
  },
  initPreviewTabs() {
    document.querySelectorAll('.prev-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.prev-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  }
};

document.getElementById('modal-close-btn')?.addEventListener('click', () => Utils.closeModal());
document.addEventListener('DOMContentLoaded', () => Utils.closeModal());
