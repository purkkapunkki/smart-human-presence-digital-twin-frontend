// The backend runs on the same computer as this app, on port 3001. A phone that
// opened the app through this computer's network address (e.g. from the QR
// code) must reach the backend through that same address, not "localhost"
// (which on a phone is the phone itself). NEXT_PUBLIC_BACKEND_URL overrides it.
const BACKEND_PORT = process.env.NEXT_PUBLIC_BACKEND_PORT ?? "3001";

function defaultBackendUrl() {
  if (typeof window === "undefined") return `http://localhost:${BACKEND_PORT}`;
  return `${window.location.protocol}//${window.location.hostname}:${BACKEND_PORT}`;
}

export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? defaultBackendUrl();
