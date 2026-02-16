// Disable Expo/Metro Fast Refresh to avoid conflicts with shadow-cljs hot reload
if (typeof window !== 'undefined') {
  window.$RefreshReg$ = () => {};
  window.$RefreshSig$ = () => (type) => type;
}

import "./app/index.js";
