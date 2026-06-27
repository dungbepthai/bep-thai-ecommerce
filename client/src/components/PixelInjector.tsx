import { useEffect } from "react";
import { trpc } from "@/lib/trpc";

/**
 * PixelInjector — mount once in App.tsx (outside routes).
 * Loads pixel settings from DB and injects tracking scripts into <head>.
 */
export default function PixelInjector() {
  const { data: pixels } = trpc.settings.getPublicPixels.useQuery(undefined, {
    staleTime: 5 * 60 * 1000, // cache 5 phút
    retry: false,
  });

  useEffect(() => {
    if (!pixels || pixels.length === 0) return;

    pixels.forEach((p: any) => {
      if (!p.isActive || !p.pixelId) return;

      const id = `pixel-script-${p.platform}`;
      if (document.getElementById(id)) return; // đã inject rồi

      if (p.platform === "tiktok") {
        injectTikTokPixel(p.pixelId, id);
      } else if (p.platform === "facebook") {
        injectFacebookPixel(p.pixelId, id);
      } else if (p.platform === "google_ads") {
        injectGoogleAds(p.pixelId, id);
      }
    });
  }, [pixels]);

  return null;
}

function injectTikTokPixel(pixelId: string, scriptId: string) {
  const script = document.createElement("script");
  script.id = scriptId;
  script.innerHTML = `
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load('${pixelId}');
  ttq.page();
}(window, document, 'ttq');
  `.trim();
  document.head.appendChild(script);
}

function injectFacebookPixel(pixelId: string, scriptId: string) {
  const script = document.createElement("script");
  script.id = scriptId;
  script.innerHTML = `
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${pixelId}');
fbq('track','PageView');
  `.trim();
  document.head.appendChild(script);
}

function injectGoogleAds(conversionId: string, scriptId: string) {
  const gtagScript = document.createElement("script");
  gtagScript.id = scriptId;
  gtagScript.async = true;
  gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${conversionId}`;
  document.head.appendChild(gtagScript);

  const inlineScript = document.createElement("script");
  inlineScript.innerHTML = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${conversionId}');
  `.trim();
  document.head.appendChild(inlineScript);
}
