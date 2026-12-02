"use client";

import { useState } from "react";
import { declineFilming, usePrivacyStatus } from "../privacy-status";

// No login and no camera needed. Nothing about the person is sent or stored.
export default function DeclinePage() {
  const { status, refresh } = usePrivacyStatus();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleDecline = async () => {
    setIsSending(true);
    setError(null);
    try {
      await declineFilming();
      setSent(true);
      void refresh();
    } catch {
      setError(
        "Couldn't reach the system. Please tell a staff member, or try again.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const declined = sent || status?.filmingAllowed === false;

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-(--rounded-corners) p-6 shadow-lg">
        <h1 className="text-2xl font-semibold">
          I don&apos;t want to be filmed
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Press the button and every camera in this space turns off. You
          don&apos;t need to log in, and nothing about you is stored.
        </p>

        {declined ? (
          <p
            className="mt-5 rounded-(--rounded-corners) bg-red-50 p-4 text-red-900"
            role="status"
          >
            <span className="font-semibold">Done.</span>{" "}
            {status && status.camerasOn > 0
              ? "The cameras are turning off now."
              : "The cameras are off and stay off until the session ends."}
          </p>
        ) : (
          <button
            type="button"
            onClick={handleDecline}
            disabled={isSending}
            className="mt-5 w-full rounded-(--rounded-corners) bg-red-600 p-4 text-lg font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isSending ? "Turning cameras off..." : "I don't want to be filmed"}
          </button>
        )}

        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </main>
  );
}
