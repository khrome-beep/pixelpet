/* Makes the game believe it is running in a desktop overlay host. Everything goes through the fixed commands in preload.js. */
(function () {
  const N = window.ppNative; if (!N) return;
  const call = (c, ...a) => N.invoke(c, ...a);
  window.PP_CHANNEL = N.dev ? 'dev' : 'live';
  window.PP_BUILD = 'v' + N.version;
  window.PP_NATIVE = { quit: () => call('quit') };
  window.PP_LAUNCHER = { ch: window.PP_CHANNEL, check: () => call('checkUpdate'), apply: () => call('applyUpdate') };
  const none = async () => {};
  const DT = {
    window: {
      getOptions: async () => ({ applied: { frame: false, transparent: true, alwaysOnTop: true } }),
      setOptions: none, setVisibleOnAllWorkspaces: none,
      place: o => call('place', o), getBounds: () => call('getBounds'), setBounds: b => call('setBounds', b),
      show: () => call('show'), hide: () => call('hide'),
      setIgnoreMouseEvents: (i, o) => call('ignore', i, o)
    },
    permissions: { state: async () => 'granted', request: async () => 'granted' },
    tray: { set: none, remove: none },
    screen: { getAllDisplays: () => call('displays') },
    app: { dock: { setIcon: none } }
  };
  window.claude = { use: async n => (n === 'desktop' ? DT : null) };
})();
