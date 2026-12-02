import { getLanAddresses } from "../../../lan-address";

// Used by /qr when it is opened on this computer as "localhost": phones need
// the network address instead. Only answers requests that already reached
// this computer, and returns nothing but local network IPs.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ addresses: getLanAddresses() });
}
