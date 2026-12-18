"use client";

import { useId, useState, type SubmitEvent } from "react";
import { mailLink, whatsappLink } from "@/content/site";
import { Field, TextArea, TextInput } from "./fields";
import { channelOf, SendButtons, SentNote, type SendChannel } from "./SendButtons";

export function ContactForm() {
  const id = useId();
  const [sent, setSent] = useState<SendChannel | null>(null);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const channel = channelOf(event);
    const text = [
      `Name: ${get("name")}`,
      `Email: ${get("email")}`,
      `Mobile: ${get("mobile")}`,
      "",
      get("message"),
    ].join("\n");

    if (channel === "whatsapp") {
      window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = mailLink(`Message from ${get("name")}`, text);
    }
    setSent(channel);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id={`${id}-name`} label="Name">
          <TextInput id={`${id}-name`} name="name" required autoComplete="name" />
        </Field>
        <Field id={`${id}-mobile`} label="Mobile">
          <TextInput
            id={`${id}-mobile`}
            name="mobile"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            pattern="[0-9+\-\s]{7,16}"
            title="A phone number, e.g. +91 98765 43210"
          />
        </Field>
      </div>
      <Field id={`${id}-email`} label="Email">
        <TextInput id={`${id}-email`} name="email" type="email" required autoComplete="email" />
      </Field>
      <Field id={`${id}-message`} label="Message">
        <TextArea id={`${id}-message`} name="message" required />
      </Field>
      <SendButtons />
      {sent && <SentNote channel={sent} />}
    </form>
  );
}
