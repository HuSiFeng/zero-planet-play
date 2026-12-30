// The app can be used throughout installation. Caching never reloads a lesson.
(() => {
  'use strict';
  const labels = {
    loading:'正在下载课程', ready:'可离线学习', updating:'重开后更新',
    error:'联网后重试', unsupported:'需联网学习'
  };
  let state = 'loading';
  const info = window.OrbitOffline = Object.freeze({
    get state() { return state; },
    get label() { return labels[state]; },
    retry() { if (state === 'error') start(true); }
  });
  function render() {
    document.querySelectorAll('[data-orbit-offline]').forEach(el => {
      if (el.textContent !== info.label) el.textContent = info.label;
    });
  }
  const modal = document.getElementById('modal');
  if (modal) new MutationObserver(render).observe(modal, {childList:true, subtree:true});
  function show(next) {
    state = next;
    render();
    window.dispatchEvent(new CustomEvent('orbit-offline', {detail:info}));
  }
  let workers;
  try { workers = navigator.serviceWorker; } catch {}
  if (!window.isSecureContext || location.protocol === 'file:' || !workers) {
    show('unsupported');
    return;
  }
  const script = new URL('sw.js', document.currentScript.src);
  const scope = new URL('./', script).href;
  let reg, generation = 0;
  const watched = new WeakSet();
  function watch(worker) {
    if (!worker || watched.has(worker)) return;
    watched.add(worker);
    worker.addEventListener('statechange', () => check());
  }
  function check(repair = false) {
    if (!reg) return;
    watch(reg.installing);
    watch(reg.waiting);
    watch(reg.active);
    const id = ++generation;
    const worker = workers.controller;
    if (!worker || worker.scriptURL !== script.href || worker.state !== 'activated') {
      show(reg.installing || reg.waiting || reg.active?.state === 'activating' ? 'loading' : 'error');
      return;
    }
    const channel = new MessageChannel();
    const timeout = setTimeout(() => finish(false), repair ? 90000 : 12000);
    function finish(ok) {
      clearTimeout(timeout);
      channel.port1.close();
      if (id === generation) show(ok ? (reg.waiting ? 'updating' : 'ready') : 'error');
    }
    channel.port1.onmessage = event => finish(event.data === true);
    try { worker.postMessage({type:'orbit-cache-check', repair}, [channel.port2]); }
    catch { finish(false); }
  }
  async function start(repair = false) {
    show('loading');
    try {
      reg = await workers.register(script.href, {scope, updateViaCache:'none'});
      reg.onupdatefound = () => check();
      check(repair);
    } catch {
      // A previously registered worker can still serve a complete offline copy.
      if (workers.controller?.scriptURL === script.href) {
        try { reg = await workers.getRegistration(scope); } catch {}
        if (reg) return check(repair);
      }
      show('error');
    }
  }
  workers.addEventListener('controllerchange', () => check());
  window.addEventListener('online', info.retry);
  window.addEventListener('pageshow', e => { if (e.persisted) check(); });
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', () => start(), {once:true});
})();
