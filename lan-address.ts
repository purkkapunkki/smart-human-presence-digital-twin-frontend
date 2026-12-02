import { networkInterfaces } from "node:os";

// IPv4 addresses of this computer on the local network (Wi-Fi / Ethernet).
// Phones on the same network reach the app through one of these, so the app
// never has to be published anywhere.
export function getLanAddresses(): string[] {
  const addresses: string[] = [];
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === "IPv4" && !entry.internal) addresses.push(entry.address);
    }
  }
  // Typical home/office ranges first, so the QR page picks the likely Wi-Fi address
  const rank = (ip: string) =>
    ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : ip.startsWith("172.") ? 2 : 3;
  return addresses.sort((a, b) => rank(a) - rank(b));
}
