// Before the first paint, so a light page never starts dark
try { if (JSON.parse(localStorage.getItem('tape-1') || '{}').light) { document.documentElement.dataset.theme = 'light'; document.querySelector('meta[name=theme-color]').content = '#efeff1' } } catch (e) { /* a first visit */ }
