"use client";

import { useSearchParams } from "next/navigation";
import { useId, useState, type SubmitEvent } from "react";
import { allProductNames, mailLink, whatsappLink } from "@/content/site";
import { Field, Select, TextArea, TextInput } from "./fields";
import { channelOf, SendButtons, SentNote, type SendChannel } from "./SendButtons";

/** Reads ?for= so "Make enquiry" links arrive with their product chosen. */
export function EnquiryFormWithProduct() {
  const params = useSearchParams();
  const requested = params.get("for") ?? "";
  const product = allProductNames.includes(requested) ? requested : "";
  return <EnquiryForm key={product} defaultProduct={product} />;
}

export function EnquiryForm({ defaultProduct = "" }: { defaultProduct?: string }) {
  const id = useId();
  const [sent, setSent] = useState<SendChannel | null>(null);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const channel = channelOf(event);

    const lines = [
      `Enquiry for: ${get("product")}`,
      `Name: ${get("name")}`,
      `Email: ${get("email")}`,
      `Mobile: ${get("mobile")}`,
      `Quantity (in Ton): ${get("quantity")}`,
      `Purpose: ${get("purpose")}`,
      get("details") ? `Requirement details: ${get("details")}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");

    if (channel === "whatsapp") {
      window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = mailLink(`Enquiry: ${get("product")}`, text);
    }
    setSent(channel);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" aria-describedby={sent ? `${id}-sent` : undefined}>
      <Field id={`${id}-product`} label="For product">
        <Select id={`${id}-product`} name="product" required defaultValue={defaultProduct}>
          <option value="" disabled>
            Choose a product
          </option>
          <optgroup label="Bhagar">
            {allProductNames
              .filter((n) => n.endsWith("Bhagar"))
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
          </optgroup>
          <optgroup label="Millet seeds">
            {allProductNames
              .filter((n) => n.endsWith("Seeds"))
              .map((n) => (
                <option key={n}>{n}</option>
              ))}
          </optgroup>
        </Select>
      </Field>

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
        <Field id={`${id}-email`} label="Email">
          <TextInput id={`${id}-email`} name="email" type="email" required autoComplete="email" />
        </Field>
        <Field id={`${id}-quantity`} label="Quantity" hint="in tonnes">
          <TextInput
            id={`${id}-quantity`}
            name="quantity"
            type="number"
            min="0"
            step="any"
            required
            inputMode="decimal"
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-ink">Purpose</legend>
        <div className="flex flex-wrap gap-3">
          {["Resale", "Personal Use"].map((purpose, i) => (
            <label
              key={purpose}
              className="flex cursor-pointer items-center gap-3 rounded-full border border-line bg-paper px-5 py-3 transition-colors has-checked:border-kokum has-checked:bg-kokum/5"
            >
              <input
                type="radio"
                name="purpose"
                value={purpose}
                required
                defaultChecked={i === 0}
                className="size-4 accent-kokum"
              />
              {purpose}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id={`${id}-details`} label="Requirement details">
        <TextArea id={`${id}-details`} name="details" placeholder="Pack size, delivery location, timelines…" />
      </Field>

      <SendButtons />
      {sent && (
        <div id={`${id}-sent`}>
          <SentNote channel={sent} />
        </div>
      )}
    </form>
  );
}
