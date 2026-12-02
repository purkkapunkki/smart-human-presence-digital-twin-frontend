"use client";

import QRCode from "qrcode";
import { useEffect, useState, useSyncExternalStore } from "react";

// Put this page on a screen next to the check-in zone. Phones scan the codes to
// open the login page or the decline page. Set NEXT_PUBLIC_APP_URL to the
// address phones can reach (e.g. http://192.168.1.20:3000), because
// "localhost" only works on this machine.
const CONFIGURED_APP_URL = process.env.NEXT_PUBLIC_APP_URL;

const subscribe = () => () => {};
const getBrowserAppUrl = () => window.location.origin;
const getServerAppUrl = () => "";

function QrCode({ url, label }: { url: string; label: string }) {
  const [qr, setQr] = useState<{ url: string; svg: string } | null>(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    QRCode.toString(url, { type: "svg", margin: 1, width: 220 })
      .then((svg) => {
        if (!cancelled) setQr({ url, svg });
      })
      .catch(() => {
        if (!cancelled) setQr(null);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <figure className="flex flex-col items-center gap-2">
      {qr && qr.url === url ? (
        <div
          className="w-[220px] max-w-full bg-white"
          role="img"
          aria-label={`QR code: ${label}`}
          // SVG markup generated locally by the qrcode library
          dangerouslySetInnerHTML={{ __html: qr.svg }}
        />
      ) : (
        <div className="size-[220px] max-w-full bg-gray-100" />
      )}
      <figcaption className="text-center">
        <span className="block font-semibold">{label}</span>
        <span className="block break-all text-xs text-gray-500">{url}</span>
      </figcaption>
    </figure>
  );
}

export default function QrPage() {
  const browserAppUrl = useSyncExternalStore(
    subscribe,
    getBrowserAppUrl,
    getServerAppUrl,
  );
  const [editedUrl, setEditedUrl] = useState<string | null>(null);

  const appUrl = (editedUrl ?? CONFIGURED_APP_URL ?? browserAppUrl).replace(
    /\/+$/,
    "",
  );
  const isLocalhost = /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(appUrl);

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-(--rounded-corners) p-5 shadow-lg">
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-xl font-semibold">Check in</h1>
            <p className="text-sm text-gray-600">
              Stand alone in the marked check-in zone and scan to log in.
            </p>
            {appUrl ? <QrCode url={`${appUrl}/`} label="Log in" /> : null}
          </section>
          <section className="flex flex-col items-center gap-2 text-center">
            <h2 className="text-xl font-semibold">Don&apos;t want to be filmed?</h2>
            <p className="text-sm text-gray-600">
              Scan to turn every camera off. No login needed.
            </p>
            {appUrl ? (
              <QrCode url={`${appUrl}/decline`} label="Turn cameras off" />
            ) : null}
          </section>
        </div>

        {isLocalhost ? (
          <p className="mt-4 text-center text-xs text-amber-700" role="status">
            Phones can&apos;t open localhost. Enter this computer&apos;s
            network address below, or set NEXT_PUBLIC_APP_URL.
          </p>
        ) : null}

        <label className="mt-4 flex flex-col text-sm">
          App address
          <input
            type="url"
            value={appUrl}
            onChange={(event) => setEditedUrl(event.target.value)}
            className="border border-gray-300 rounded-(--rounded-corners) p-2"
          />
        </label>
      </div>
    </main>
  );
}
