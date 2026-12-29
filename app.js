const installAppBtn = document.getElementById('installAppBtn');
let deferredInstallPrompt = null;

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosSafari() {
  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isWebkit = /webkit/.test(ua) && !/crios|fxios|opios/.test(ua);
  return isIos && isWebkit;
}

if (!isStandalone() && installAppBtn) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installAppBtn.classList.remove('hidden');
  });

  if (isIosSafari()) {
    installAppBtn.textContent = 'ADD TO HOME';
    installAppBtn.classList.remove('hidden');
  }

  installAppBtn.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installAppBtn.classList.add('hidden');
      return;
    }

    if (isIosSafari()) {
      alert('Tap Share (↑) in Safari, then choose "Add to Home Screen" to install the Uptech Razing shortcut.');
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installAppBtn.classList.add('hidden');
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
