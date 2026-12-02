"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { declineFilming, usePrivacyStatus } from "./privacy-status";

const ACK_KEY = "cameras-on-acknowledged";
// Pages where the notice must not cover the content
const NO_NOTICE_PATHS = ["/decline", "/qr"];

function readAck() {
  try {
    return window.sessionStorage.getItem(ACK_KEY) === "1";
  } catch {
    return false;
  }
}

function writeAck(value: boolean) {
  try {
    if (value) window.sessionStorage.setItem(ACK_KEY, "1");
    else window.sessionStorage.removeItem(ACK_KEY);
  } catch {
    // Storage blocked: the notice just shows again on the next page load
  }
}

// Big centred notice over a blurred page. It can't be skipped: the person
// either continues knowing they are filmed, or turns the cameras off.
function CamerasOnNotice({
  onContinue,
  onDeclined,
}: {
  onContinue: () => void;
  onDeclined: () => void;
}) {
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDecline = async () => {
    setIsSending(true);
    setError(null);
    try {
      await declineFilming();
      onDeclined();
    } catch {
      setError(
        "Couldn't reach the system. Please tell a staff member, or try again.",
      );
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 p-4 backdrop-blur-md">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cameras-on-title"
        aria-describedby="cameras-on-text"
        className="w-full max-w-md rounded-(--rounded-corners) border border-green-300 bg-white p-6 text-center shadow-2xl"
      >
        <div
          className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-green-100 text-green-800"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M15 10l4.55-2.28A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.9L15 14" />
            <rect x="3" y="6" width="12" height="12" rx="2" />
            <circle cx="9" cy="12" r="1.5" fill="currentColor" stroke="none" />
          </svg>
        </div>
        <h2 id="cameras-on-title" className="text-3xl font-bold text-green-900">
          Cameras are on
        </h2>
        <p id="cameras-on-text" className="mt-3 text-gray-700">
          This space is being filmed. If you don&apos;t want to be filmed, every
          camera turns off as soon as you say so. No login needed.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onContinue}
            autoFocus
            className="w-full rounded-(--rounded-corners) bg-blue-500 p-3 font-semibold text-white transition-colors hover:bg-blue-600 cursor-pointer"
          >
            I understand, continue
          </button>
          <button
            type="button"
            onClick={handleDecline}
            disabled={isSending}
            className="w-full rounded-(--rounded-corners) bg-red-600 p-3 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {isSending ? "Turning cameras off..." : "I don't want to be filmed"}
          </button>
        </div>
        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

// Shown on every page so everyone can see whether the cameras are filming.
// "On"/"off" is what the cameras themselves report (camera:status).
export default function CameraStatusBanner() {
  const { status, reachable, refresh } = usePrivacyStatus();
  const pathname = usePathname();
  const [acknowledged, setAcknowledged] = useState(
    () => typeof window !== "undefined" && readAck(),
  );

  // Every time the cameras turn off, everyone has to acknowledge again the
  // next time they turn on
  const camerasOn = Boolean(reachable && status && status.camerasOn > 0);
  const [wasOn, setWasOn] = useState(camerasOn);
  if (camerasOn !== wasOn) {
    setWasOn(camerasOn);
    if (!camerasOn && status) {
      setAcknowledged(false);
      writeAck(false);
    }
  }

  const showNotice =
    camerasOn &&
    status?.filmingAllowed === true &&
    !acknowledged &&
    !NO_NOTICE_PATHS.includes(pathname);

  let tone = "bg-gray-100 text-gray-800 border-gray-300";
  let title = "Camera status unknown";
  let detail = "Can't reach the backend.";

  if (status && reachable) {
    if (status.camerasOn > 0) {
      tone = status.filmingAllowed
        ? "bg-green-50 text-green-900 border-green-300"
        : "bg-red-50 text-red-900 border-red-300";
      title = status.filmingAllowed ? "Cameras on" : "Cameras turning off...";
      detail = status.filmingAllowed
        ? "This space is being filmed."
        : "Someone declined being filmed. Waiting for the camera to confirm it is off.";
    } else {
      tone = "bg-red-50 text-red-900 border-red-300";
      title = "Cameras off";
      detail = !status.filmingAllowed
        ? "Someone declined being filmed. Cameras stay off until the session is reset."
        : status.cameraCount === 0
          ? "No camera is connected."
          : "No camera is filming.";
    }
  }

  return (
    <>
      {showNotice ? (
        <CamerasOnNotice
          onContinue={() => {
            setAcknowledged(true);
            writeAck(true);
          }}
          onDeclined={() => void refresh()}
        />
      ) : null}
      <div
        className={`border-b px-4 py-2 text-sm ${tone}`}
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p>
            <span className="font-semibold">{title}</span>
            <span className="ml-2">{detail}</span>
          </p>
          {pathname !== "/decline" && status?.filmingAllowed !== false ? (
            <Link href="/decline" className="font-medium underline">
              I don&apos;t want to be filmed
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}
