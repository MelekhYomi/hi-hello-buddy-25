import { useState, type FormEvent } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings, cleanWaNumber } from "@/lib/site-settings";
import { notifyAcademyApplication } from "@/lib/academy.functions";

/**
 * Application form for the C Imperium Creative Academy 2027 cohort. The answers
 * land in `academy_applications` (anon INSERT; staff review before any admission
 * offer) and a best-effort email goes to the studio inbox plus an acknowledgement
 * to the applicant — no payment at this stage.
 */

type Field =
  | {
      kind: "input";
      name: string;
      label: string;
      type?: "text" | "email" | "tel" | "number";
      required?: boolean;
      placeholder?: string;
      hint?: string;
    }
  | {
      kind: "area";
      name: string;
      label: string;
      required?: boolean;
      placeholder?: string;
      hint?: string;
    }
  | {
      kind: "choice";
      name: string;
      label: string;
      options: readonly string[];
      required?: boolean;
      /** Adds an "Other" option with a follow-up text box. */
      allowOther?: boolean;
    };

type FormSpec = { eyebrow: string; title: string; welcome: string; fields: Field[] };

const HEAR_ABOUT = [
  "Instagram",
  "WhatsApp",
  "Facebook",
  "TikTok",
  "A friend or family member",
  "Walk-in / office visit",
] as const;

const APPLICATION: FormSpec = {
  eyebrow: "2027 cohort — application",
  title: "APPLY TO THE ACADEMY",
  welcome:
    "Applications are open for the 2027 cohort. Fill in the form below and our team will review your application and get back to you with the outcome. Only three (3) participants will be admitted.",
  fields: [
    {
      kind: "input",
      name: "fullName",
      label: "FULL NAME",
      required: true,
      placeholder: "e.g. Abayomi Okafor",
    },
    {
      kind: "input",
      name: "email",
      label: "EMAIL ADDRESS",
      type: "email",
      required: true,
      placeholder: "you@example.com",
    },
    {
      kind: "input",
      name: "phone",
      label: "PHONE NUMBER / WHATSAPP",
      type: "tel",
      required: true,
      placeholder: "e.g. 0803 000 0000",
    },
    {
      kind: "input",
      name: "age",
      label: "AGE",
      type: "number",
      required: true,
      placeholder: "e.g. 22",
    },
    {
      kind: "input",
      name: "location",
      label: "LOCATION",
      required: true,
      placeholder: "City, State — e.g. Jos, Plateau",
    },
    {
      kind: "area",
      name: "education",
      label: "EDUCATIONAL BACKGROUND",
      required: true,
      placeholder:
        "e.g. OND in Business Administration, Federal Polytechnic — or secondary school only",
    },
    {
      kind: "choice",
      name: "hasLaptop",
      label: "DO YOU HAVE A PERSONAL LAPTOP?",
      options: ["Yes", "No"],
      required: true,
    },
    {
      kind: "input",
      name: "laptopSpecs",
      label: "LAPTOP SPECIFICATIONS",
      placeholder: "e.g. HP EliteBook, Core i5 8th Gen, 8GB RAM, 256GB SSD, Windows 11",
      hint: "Required if you have a laptop.",
    },
    {
      kind: "area",
      name: "experience",
      label: "PREVIOUS DESIGN EXPERIENCE ( IF ANY )",
      placeholder: "e.g. Self-taught Canva user for one year, or None — beginners are welcome",
    },
    {
      kind: "area",
      name: "motivation",
      label: "WHY DO YOU WANT TO JOIN THE PROGRAMME?",
      required: true,
      placeholder: "Tell us what you hope to learn and where you want to be after the 12 months.",
    },
    {
      kind: "choice",
      name: "available12Months",
      label: "ARE YOU AVAILABLE FOR THE FULL 12 MONTHS ( TRAINING + INTERNSHIP )?",
      options: ["Yes", "No"],
      required: true,
    },
    {
      kind: "choice",
      name: "heardAbout",
      label: "HOW DID YOU HEAR ABOUT C IMPERIUM CREATIVE ACADEMY?",
      options: HEAR_ABOUT,
      required: true,
      allowOther: true,
    },
  ],
};

const inputClass =
  "w-full rounded-md border border-border bg-card/60 px-4 py-3 text-base outline-none focus:border-imperium md:text-sm";

type Answers = Record<string, string>;

function uuid(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (c?.randomUUID) return c.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function useWaLink() {
  const { data: settings } = useSiteSettings();
  const number = cleanWaNumber(settings?.whatsapp_number) || "2348038577654";
  return (message: string) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function AcademyApplicationForm() {
  const wa = useWaLink();

  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState("");

  const setValue = (name: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const chosen = (field: Extract<Field, { kind: "choice" }>): string => answers[field.name] ?? "";

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    for (const field of APPLICATION.fields) {
      if (!("name" in field)) continue;
      const value = (answers[field.name] ?? "").trim();

      if (field.kind === "choice") {
        if (field.required && !value) errs[field.name] = "Please choose an option.";
        else if (
          field.allowOther &&
          value === "Other" &&
          !(answers[`${field.name}_other`] ?? "").trim()
        )
          errs[field.name] = "Please tell us what “Other” means.";
        continue;
      }

      // Laptop specifications are only required when the applicant has one.
      const conditionallyRequired = field.name === "laptopSpecs" && answers.hasLaptop === "Yes";
      if (field.name === "laptopSpecs" && !conditionallyRequired) continue;
      if (!field.required && !conditionallyRequired && !value) continue;
      if (!value) {
        errs[field.name] = "This field is required.";
        continue;
      }
      if (
        field.kind === "input" &&
        field.type === "email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ) {
        errs[field.name] = "Please enter a valid email address.";
      }
      if (field.kind === "input" && field.type === "number") {
        const n = Number(value);
        if (!Number.isInteger(n) || n < 1 || n > 120)
          errs[field.name] = "Please enter a valid age.";
      }
      if (
        field.kind === "input" &&
        field.type === "tel" &&
        value.replace(/[^0-9]/g, "").length < 6
      ) {
        errs[field.name] = "Please enter a valid phone number.";
      }
    }
    return errs;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const found = validate();
    setErrors(found);
    setServerError("");
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(first)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setBusy(true);
    try {
      const applicationId = uuid();
      const heardAbout =
        answers.heardAbout === "Other"
          ? (answers.heardAbout_other ?? "").trim()
          : (answers.heardAbout ?? "").trim();

      // No .select(): insert with return=minimal, so anon needs no read policy.
      const { error: insErr } = await supabase.from("academy_applications").insert({
        id: applicationId,
        full_name: answers.fullName.trim(),
        email: answers.email.trim(),
        phone: answers.phone.trim(),
        age: Number(answers.age),
        location: answers.location.trim(),
        education: answers.education.trim(),
        has_laptop: answers.hasLaptop === "Yes",
        laptop_specs: (answers.laptopSpecs ?? "").trim() || null,
        experience: (answers.experience ?? "").trim() || null,
        motivation: answers.motivation.trim(),
        available_12_months: answers.available12Months === "Yes",
        heard_about: heardAbout || null,
      });
      if (insErr) throw new Error(insErr.message);

      // Best-effort email: never fail the application over a notification.
      try {
        await notifyAcademyApplication({
          data: {
            id: applicationId,
            fullName: answers.fullName.trim(),
            email: answers.email.trim(),
            phone: answers.phone.trim(),
            age: Number(answers.age),
            location: answers.location.trim(),
            education: answers.education.trim(),
            hasLaptop: answers.hasLaptop === "Yes",
            laptopSpecs: (answers.laptopSpecs ?? "").trim(),
            experience: (answers.experience ?? "").trim(),
            motivation: answers.motivation.trim(),
            available12Months: answers.available12Months === "Yes",
            heardAbout: heardAbout,
          },
        });
      } catch {
        /* notification is a bonus — the application is already stored */
      }

      setReference(`CI-ACA-${applicationId.replace(/-/g, "").slice(0, 8).toUpperCase()}`);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  /* ---- Success ---- */
  if (reference) {
    return (
      <div className="rounded-lg border border-imperium/40 bg-card p-6 text-center md:p-8">
        <CheckCircle2 className="mx-auto h-14 w-14 text-imperium" />
        <h3 className="mt-4 font-display text-3xl md:text-4xl">APPLICATION RECEIVED.</h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Thank you — your application for the 2027 cohort is with our team. Every application is
          reviewed before admission offers are made, and we will contact you on your phone or email
          with the outcome.
        </p>
        <p className="mt-4 text-xs text-muted-foreground">
          Your reference: <span className="font-mono text-foreground">{reference}</span>
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a
            href={wa(
              `Hi C Imperium, I just applied to the Creative Academy 2027 cohort. Reference: ${reference}`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-cta inline-flex h-12 items-center px-8"
          >
            Message us on WhatsApp
          </a>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          All applications are subject to review and selection. Applying does not guarantee
          admission.
        </p>
      </div>
    );
  }

  /* ---- Form ---- */
  return (
    <div className="rounded-lg border border-imperium/40 bg-card p-6 md:p-8">
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-imperium">
        {APPLICATION.eyebrow}
      </span>
      <h3 className="mt-2 font-display text-2xl md:text-3xl">{APPLICATION.title}</h3>
      <div className="mt-2 h-px w-20 bg-imperium" />
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{APPLICATION.welcome}</p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        {APPLICATION.fields.map((field) => (
          <FieldView
            key={field.name}
            field={field}
            value={answers[field.name] ?? ""}
            otherValue={answers[`${field.name}_other`] ?? ""}
            error={errors[field.name]}
            onValue={setValue}
            onOther={(name, text) => setValue(`${name}_other`, text)}
          />
        ))}

        {serverError && (
          <p className="flex items-start gap-2 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-cta flex h-14 w-full items-center justify-center gap-2 disabled:opacity-50"
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Sending your application…
            </>
          ) : (
            <>
              Submit application <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          All applications are subject to review and selection. Applying does not guarantee
          admission.
        </p>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Field rendering                                                     */
/* ------------------------------------------------------------------ */

function FieldView({
  field,
  value,
  otherValue,
  error,
  onValue,
  onOther,
}: {
  field: Field;
  value: string;
  otherValue: string;
  error: string | undefined;
  onValue: (name: string, value: string) => void;
  onOther: (name: string, text: string) => void;
}) {
  const required = "required" in field && field.required ? true : field.name === "laptopSpecs";
  const label = (
    <span className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
      {field.label}
      {required && <span className="text-imperium"> *</span>}
      {"hint" in field && field.hint ? (
        <span className="ml-2 normal-case tracking-normal text-muted-foreground/70">
          {field.hint}
        </span>
      ) : null}
    </span>
  );

  const err = error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null;
  const box = error ? `${inputClass} border-destructive` : inputClass;

  if (field.kind === "input") {
    return (
      <div id={field.name}>
        {label}
        <input
          type={field.type ?? "text"}
          value={value}
          onChange={(e) => onValue(field.name, e.target.value)}
          placeholder={field.placeholder}
          min={field.type === "number" ? 1 : undefined}
          max={field.type === "number" ? 120 : undefined}
          autoComplete={
            field.type === "email"
              ? "email"
              : field.type === "tel"
                ? "tel"
                : field.name === "fullName"
                  ? "name"
                  : "on"
          }
          className={box}
        />
        {err}
      </div>
    );
  }

  if (field.kind === "area") {
    return (
      <div id={field.name}>
        {label}
        <textarea
          rows={3}
          value={value}
          onChange={(e) => onValue(field.name, e.target.value)}
          placeholder={field.placeholder}
          className={`${box} min-h-[96px] resize-y`}
        />
        {err}
      </div>
    );
  }

  // choice (radio)
  const wantOther = Boolean(field.allowOther) && value === "Other";
  return (
    <div id={field.name}>
      {label}
      <div className="grid gap-2 sm:grid-cols-2">
        {[...field.options, ...(field.allowOther ? ["Other"] : [])].map((opt) => {
          const checked = value === opt;
          return (
            <label
              key={opt}
              className={`flex cursor-pointer items-start gap-3 border px-4 py-3 transition-colors ${
                checked
                  ? "border-imperium bg-imperium/10"
                  : "border-border/60 hover:border-imperium/50"
              }`}
            >
              <input
                type="radio"
                name={field.name}
                checked={checked}
                onChange={() => onValue(field.name, opt)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-imperium"
              />
              <span className="text-sm leading-snug">{opt}</span>
            </label>
          );
        })}
      </div>
      {wantOther && (
        <input
          value={otherValue}
          onChange={(e) => onOther(field.name, e.target.value)}
          placeholder="Please specify"
          className={`${box} mt-2`}
        />
      )}
      {err}
    </div>
  );
}
