"use client";

import { OPEN_CHAT_EVENT } from "@/lib/client-constants";

export default function OpenChatButton({
  label = "Ask Acoustic AI Advisor",
  className = "btn btn-primary",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
      className={className}
    >
      {label}
    </button>
  );
}
