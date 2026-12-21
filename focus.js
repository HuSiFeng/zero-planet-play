// Keep the live textarea (selection, IME and undo state) in its original DOM.
(() => {
  'use strict';
  const root = document.documentElement;
  const panel = document.querySelector('.panel');
  const goal = document.getElementById('goal');
  const station = panel.parentElement;
  const viewport = window.visualViewport;
  const narrow = matchMedia('(max-width: 700px)');
  const touch = matchMedia('(pointer: coarse) and (max-width: 1180px)');
  let session, frame = 0, blurTimer, closeTimer;
  const shouldFocus = () => narrow.matches || touch.matches;
  const viewHeight = () => Math.floor(viewport?.height || innerHeight);
  const viewWidth = () => Math.floor(viewport?.width || innerWidth);

  // Native scrolling misses programmatic edits (e.g. indent, insert or undo).
  // With wrap="off", offsets depend only on the current line. Measure tabs and
  // mixed CJK/Latin text with the same font as the textarea.
  function keepCaret() {
    const { entry, measure } = session;
    if (document.activeElement !== entry || !entry.clientHeight) return;
    const pos = entry.selectionDirection === 'backward' ? entry.selectionStart : entry.selectionEnd;
    const before = entry.value.slice(0, pos);
    const style = getComputedStyle(entry);
    const lineHeight = parseFloat(style.lineHeight);
    const top = (before.split('\n').length - 1) * lineHeight;
    if (top < entry.scrollTop) entry.scrollTop = Math.floor(top);
    else if (top + lineHeight > entry.scrollTop + entry.clientHeight)
      entry.scrollTop = Math.ceil(top + lineHeight - entry.clientHeight);
    if (entry.scrollWidth <= entry.clientWidth) return;
    measure.style.font = style.font || style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    measure.textContent = before.slice(before.lastIndexOf('\n') + 1);
    const x = measure.getBoundingClientRect().width;
    if (x < entry.scrollLeft + 2) entry.scrollLeft = Math.max(0, x - 16);
    else if (x > entry.scrollLeft + entry.clientWidth - 4)
      entry.scrollLeft = x - entry.clientWidth + 12;
  }

  function markOverflow() {
    if (!session) return;
    panel.classList.toggle('goal-more', goal.scrollHeight - goal.scrollTop > goal.clientHeight + 2);
  }

  function layout() {
    const s = session;
    const height = viewHeight(), width = viewWidth();
    const split = width >= 820 || (width >= 530 && height <= 500) || (width >= 460 && height <= 230);
    const compact = height < (split ? 290 : 370);
    const tiny = height < (split ? 180 : 270);
    panel.style.setProperty('--view-h', height + 'px');
    panel.style.setProperty('--view-w', width + 'px');
    panel.style.setProperty('--view-y', Math.round(viewport?.offsetTop || 0) + 'px');
    panel.style.setProperty('--view-x', Math.round(viewport?.offsetLeft || 0) + 'px');
    panel.classList.toggle('split', split);
    panel.classList.toggle('compact', compact);
    panel.classList.toggle('tiny', tiny);
    if (s.toggle) {
      const show = s.showSample ?? height >= (split ? 240 : 450);
      panel.classList.toggle('show-sample', show);
      s.toggle.setAttribute('aria-expanded', String(show));
    }
    // On Android the Back button often hides the IME without blurring. Only
    // treat a full-height return as dismissal after a same-width contraction.
    clearTimeout(closeTimer);
    if (Math.abs(s.width - width) > 12 || (viewport?.scale || 1) !== 1) {
      s.width = width;
      s.height = height;
      s.keyboard = false;
    } else if (height < s.height - 110) {
      s.keyboard = true;
    } else if (s.keyboard && height >= s.height - 38) {
      closeTimer = setTimeout(leave, 260);
    }
    // Some iPhones still advertise the home indicator's inset above the keyboard.
    panel.classList.toggle('with-keyboard', s.keyboard || innerHeight - height > 110);
    markOverflow();
  }

  // Coalesce Safari's paired scroll/resize events. A pan by itself must not
  // yank the code back to the caret while the user reads another line.
  function requestUpdate(resize, caret) {
    if (!session) return;
    session.resize ||= resize;
    session.caret ||= caret;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!session) return;
      if (session.resize) layout();
      if (session.caret) keepCaret();
      session.resize = session.caret = false;
    });
  }
  const resize = () => requestUpdate(true, true);
  const pan = () => requestUpdate(true, false);
  const edit = () => requestUpdate(false, true);
  function select() {
    if (session && document.activeElement === session.entry) edit();
  }

  function button(id, label, icon) {
    const b = document.createElement('button');
    b.id = id;
    b.type = 'button';
    b.innerHTML = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">' + icon + '</svg>' + label;
    return b;
  }

  function enter(entry) {
    if (session || entry.readOnly || !shouldFocus() || document.getElementById('modal').open) return;
    const example = panel.querySelector('#work > .example');
    const sample = example || panel.querySelector('.compare .output');
    const done = button('focusDone', '完成', '<rect x="2" y="3" width="20" height="12" rx="2"/><path d="M6 7h.3M10 7h.3M14 7h.3M18 7h.3M8 11h8M9 19l3 2 3-2"/>');
    done.setAttribute('aria-label', '完成编辑，收起键盘');
    done.onclick = leave;
    const measure = document.createElement('span');
    measure.className = 'caret-measure';
    measure.setAttribute('aria-hidden', 'true');
    const s = session = {
      entry, done, measure, width: viewWidth(), height: viewHeight(),
      scroll: scrollY, top: entry.getBoundingClientRect().top
    };
    station.style.setProperty('--station-h', station.offsetHeight + 'px');
    panel.querySelector('.actions').prepend(done);
    panel.append(measure);
    if (sample) {
      const toggle = s.toggle = button('focusSample', example ? '样例' : '原输出', '<path d="m6 9 6 6 6-6"/>');
      sample.id = 'focusData';
      s.sample = sample;
      toggle.setAttribute('aria-controls', sample.id);
      toggle.onclick = () => {
        s.showSample = toggle.getAttribute('aria-expanded') !== 'true';
        resize();
      };
      panel.querySelector('.eTop').prepend(toggle);
    }
    root.classList.add('orbit-focus');
    layout();
    edit();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', pan);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    goal.addEventListener('scroll', markOverflow);
    entry.addEventListener('input', edit);
    document.addEventListener('selectionchange', select);
  }

  function leave() {
    if (!session) return;
    const s = session;
    session = null;
    clearTimeout(blurTimer);
    clearTimeout(closeTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    viewport?.removeEventListener('resize', resize);
    viewport?.removeEventListener('scroll', pan);
    window.removeEventListener('resize', resize);
    window.removeEventListener('orientationchange', resize);
    goal.removeEventListener('scroll', markOverflow);
    s.entry.removeEventListener('input', edit);
    document.removeEventListener('selectionchange', select);
    s.entry.blur();
    s.done.remove();
    s.measure.remove();
    s.toggle?.remove();
    s.sample?.removeAttribute('id');
    root.classList.remove('orbit-focus');
    panel.classList.remove('split', 'compact', 'tiny', 'show-sample', 'goal-more', 'with-keyboard');
    for (const axis of ['x','y','h','w']) panel.style.removeProperty('--view-' + axis);
    station.style.removeProperty('--station-h');
    // Restore synchronously so that navigation and result scrolling take priority.
    let y = s.scroll;
    if (s.entry.isConnected) {
      const r = s.entry.getBoundingClientRect();
      if (r.bottom + scrollY - y < 45 || r.top + scrollY - y > innerHeight - 45) {
        y = scrollY + r.top - Math.max(32, Math.min(s.top, innerHeight * .4));
      }
    }
    if (Math.abs(scrollY - y) > 1) window.scrollTo({top: y, behavior: 'instant'});
  }

  // Preserve focus until the original button's click has been dispatched.
  // Leave native touch scrolling and selection in the textarea untouched.
  panel.addEventListener('mousedown', e => {
    if (session && e.target !== session.entry && e.button === 0) e.preventDefault();
  });
  panel.addEventListener('focusin', e => {
    if (e.target.id !== 'entry') return;
    clearTimeout(blurTimer);
    enter(e.target);
  });
  panel.addEventListener('focusout', e => {
    if (e.target !== session?.entry) return;
    blurTimer = setTimeout(() => {
      if (session && document.activeElement !== session.entry) leave();
    }, 150);
  });
  panel.addEventListener('keydown', e => {
    if (session && e.key === 'Escape' && !e.isComposing) {
      e.preventDefault();
      leave();
    }
  });
  // Desktop window resizing and tablet rotation can cross the layout boundary.
  function modeChanged() {
    if (!shouldFocus()) leave();
    else if (document.activeElement?.id === 'entry') enter(document.activeElement);
  }
  narrow.addEventListener?.('change', modeChanged);
  touch.addEventListener?.('change', modeChanged);
  window.addEventListener('pagehide', leave);
  window.OrbitFocus = { leave };
})();
