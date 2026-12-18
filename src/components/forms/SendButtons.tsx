import type { SubmitEvent } from "react";
import { Mail, WhatsApp } from "@/components/icons";

export type SendChannel = "whatsapp" | "email";

/** The two ways a form can reach Magic Millets. Read the clicked one from the submit event. */
export function SendButtons() {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="submit"
        name="channel"
        value="whatsapp"
        className="inline-flex items-center gap-2.5 rounded-full bg-kokum px-6 py-3.5 font-semibold text-paper shadow-[0_14px_30px_-16px_rgb(109_10_49/0.9)] transition-colors hover:bg-kokum-deep"
      >
        <WhatsApp className="size-4" /> Send on WhatsApp
      </button>
      <button
        type="submit"
        name="channel"
        value="email"
        className="inline-flex items-center gap-2.5 rounded-full border border-kokum/25 px-6 py-3.5 font-semibold text-kokum transition-colors hover:border-kokum hover:bg-kokum hover:text-paper"
      >
        <Mail className="size-4" /> Send by email
      </button>
    </div>
  );
}

export function channelOf(event: SubmitEvent<HTMLFormElement>): SendChannel {
  const submitter = event.nativeEvent.submitter as HTMLButtonElement | null;
  return submitter?.value === "email" ? "email" : "whatsapp";
}

export function SentNote({ channel }: { channel: SendChannel }) {
  return (
    <p role="status" className="rounded-2xl bg-leaf/10 px-4 py-3 text-sm text-ink">
      {channel === "whatsapp"
        ? "WhatsApp has opened with your message filled in. Press send there and it reaches us."
        : "Your email app has opened with your message filled in. Press send there and it reaches us."}
    </p>
  );
}
