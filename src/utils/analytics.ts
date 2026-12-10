type AnalyticsWindow = Window & { dataLayer?: unknown[] };

let gtag: ((...args: unknown[]) => void) | undefined;

export function initializeAnalytics() {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
  if (!import.meta.env.PROD || !measurementId || !/^G-[A-Z0-9]+$/.test(measurementId) || gtag) return;

  const analyticsWindow: AnalyticsWindow = window;
  const dataLayer = (analyticsWindow.dataLayer ??= []);
  // Google Tag reads the queued commands as arguments objects.
  gtag = function () {
    dataLayer.push(arguments);
  };

  gtag('js', new Date());
  gtag('config', measurementId, {
    page_location: window.location.origin + window.location.pathname,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);
}

export function trackCardExport(format: 'poster' | 'mobile') {
  gtag?.('event', 'card_export', { export_format: format });
}
