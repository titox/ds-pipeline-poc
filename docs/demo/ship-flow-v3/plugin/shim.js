// Demo shim for the real Ruby DS panel (ui.html), loaded before the panel's own scripts.
// It stands in for the two things the panel talks to:
//   - the local bridge (a WebSocket on localhost:9223): a fake socket that the stage drives
//   - Figma's plugin code (code.js): the stage receives the panel's postMessages and answers them
// Nothing leaves the page. Used only by the ship-flow demo.
(function () {
  const conns = [];
  class FakeWS {
    constructor(url) {
      this.url = url;
      this.port = Number(String(url).split(':').pop());
      this.readyState = 0;
      setTimeout(() => {
        if (this.port === 9223) {
          this.readyState = 1;
          conns.push(this);
          if (this.onopen) this.onopen({});
          this._recv({ type: 'SERVER_HELLO', data: { port: 9223, pid: 4242, serverVersion: '2.5.1' } });
        } else {
          this.readyState = 3;
          if (this.onerror) this.onerror({});
          if (this.onclose) this.onclose({});
        }
      }, 60);
    }
    send(s) {
      let m; try { m = JSON.parse(s); } catch (e) { return; }
      parent.postMessage({ demoFromBridge: m }, '*');
    }
    close() { this.readyState = 3; }
    _recv(m) { if (this.onmessage) this.onmessage({ data: JSON.stringify(m) }); }
  }
  FakeWS.CONNECTING = 0; FakeWS.OPEN = 1; FakeWS.CLOSING = 2; FakeWS.CLOSED = 3;
  window.WebSocket = FakeWS;

  // The panel probes /health on the bridge ports: answer "no server" quietly, the fake socket is enough
  const realFetch = window.fetch.bind(window);
  window.fetch = (u, o) => /localhost:92\d\d/.test(String(u)) ? Promise.reject(new Error('demo')) : realFetch(u, o);

  // Sound: the plugin's beeps go through a master volume the stage controls, so they play only
  // while the Figma scene is on screen. v3: always muted, the stage cannot switch the sound on.
  const masters = new Set(); let muted = true;
  const RealAC = window.AudioContext || window.webkitAudioContext;
  if (RealAC) {
    const realDest = Object.getOwnPropertyDescriptor(RealAC.prototype, 'destination') || Object.getOwnPropertyDescriptor(Object.getPrototypeOf(RealAC.prototype), 'destination');
    class DemoAC extends RealAC {
      constructor(...a) { super(...a); const g = this.createGain(); g.gain.value = muted ? 0 : 1; g.connect(realDest.get.call(this)); this.__master = g; masters.add(g); }
      get destination() { return this.__master; }
    }
    window.AudioContext = DemoAC; window.webkitAudioContext = DemoAC;
  }
  window.__demoMuted = () => muted;
  let n = 0;
  window.addEventListener('message', e => {
    const d = e.data;
    if (d && d.demoRpc) conns.forEach(c => c._recv({ id: 'demo' + (++n), method: d.demoRpc.method, params: d.demoRpc.params }));
    if (d && typeof d.demoMute === 'boolean') { muted = true; /* v3: always silent, whatever the stage asks */ masters.forEach(g => { g.gain.value = muted ? 0 : 1; }); }
    if (d && d.demoEval === 'click' && d.selector) { const el = document.querySelector(d.selector); if (el) el.click(); }
  });
  // A stored pairing code, as code.js would return it, so the panel opens its socket
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => window.__onPairingValue && window.__onPairingValue('0'.repeat(64)), 300));
})();
