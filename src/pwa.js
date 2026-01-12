import { Workbox } from 'workbox-window';

let wb;

if ('serviceWorker' in navigator) {
  wb = new Workbox('/sw.js');

  wb.addEventListener('controlling', () => {
    console.log('Service Worker is controlling the page');
  });

  wb.addEventListener('activated', (event) => {
    console.log('Service Worker activated', event);
  });

  wb.addEventListener('waiting', (event) => {
    console.log('Service Worker waiting', event);
    
    // Show update prompt to user
    if (confirm('New version available! Would you like to update?')) {
      wb.addEventListener('externalactivated', () => {
        window.location.reload();
      });
      wb.messageSkipWaiting();
    }
  });

  wb.register()
    .then((registration) => {
      console.log('Service Worker registered:', registration);
    })
    .catch((error) => {
      console.error('Service Worker registration failed:', error);
    });
} else {
  console.log('Service Worker is not supported');
}
