import { PROFILE } from '../data/portfolio.js';
import { soundEngine } from '../audio/sound.js';

export function initLetterModal({ onClose }) {
  const root = document.getElementById('letter');
  const form = document.getElementById('letter-form');
  const status = document.getElementById('letter-status');
  const closeBtn = document.getElementById('letter-close');
  const confirmBox = document.getElementById('letter-confirm');
  const keepBtn = document.getElementById('letter-keep');
  const discardBtn = document.getElementById('letter-discard');

  const isDirty = () => {
    const fd = new FormData(form);
    return Boolean(
      String(fd.get('name') || '').trim() ||
        String(fd.get('email') || '').trim() ||
        String(fd.get('message') || '').trim()
    );
  };

  const actuallyClose = () => {
    confirmBox.hidden = true;
    root.classList.remove('is-open');
    setTimeout(() => {
      root.hidden = true;
      status.textContent = '';
      onClose?.();
    }, 220);
  };

  closeBtn.addEventListener('click', () => {
    soundEngine.playPropFoley('message', true);
    if (isDirty()) {
      confirmBox.hidden = false;
    } else {
      actuallyClose();
    }
  });

  keepBtn.addEventListener('click', () => {
    confirmBox.hidden = true;
  });

  discardBtn.addEventListener('click', () => {
    form.reset();
    actuallyClose();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('botcheck')) return;

    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const message = String(fd.get('message') || '').trim();

    if (!name || !email || !message) {
      status.textContent = 'Please fill in your name, email, and message.';
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;

    soundEngine.playPropFoley('message');
    status.textContent = `Opening email client for ${PROFILE.email}...`;
    setTimeout(() => {
      form.reset();
      actuallyClose();
    }, 1500);
  });

  return {
    open() {
      confirmBox.hidden = true;
      status.textContent = '';
      root.hidden = false;
      requestAnimationFrame(() => root.classList.add('is-open'));
    },
    close: actuallyClose,
    isOpen: () => !root.hidden
  };
}
