import type { NextConfig } from "next";
import { getLanAddresses } from "./lan-address";

const nextConfig: NextConfig = {
  // The app runs only on this computer; phones on the same Wi-Fi open it
  // through its network address (QR code on /qr). The dev server blocks its
  // scripts for any address not listed here, so allow this computer's own
  // network addresses (read again on every dev server start).
  allowedDevOrigins: getLanAddresses(),
};

export default nextConfig;
