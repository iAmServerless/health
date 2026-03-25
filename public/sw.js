self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event) {
  let data = {};
  if (event.data) {
    data = event.data.json();
  }

  const title = data.title || 'Time to Workout!';
  const options = {
    body: data.body || 'Don\'t forget your daily fitness goal!',
    icon: '/vite.svg',
    badge: '/vite.svg'
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Mock scheduled notification fallback for local host testing without push service
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SCHEDULE_NOTIFICATION') {
    setTimeout(() => {
      self.registration.showNotification(event.data.title, {
        body: event.data.body,
        icon: '/vite.svg'
      });
    }, event.data.delay);
  }
});
