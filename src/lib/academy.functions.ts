import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Creative Academy application notifications. The row itself is inserted by the
// browser (anon INSERT policy, like the service briefs); this only emails the
// studio the full application and acknowledges the applicant. Best-effort: if
// Resend isn't configured yet the messages stay queued in outbound_messages,
// and a stale edge function never blocks the application (the client ignores
// failures — the row is already stored).

const applicationSchema = z.object({
  id: z.string().min(8).max(64),
  fullName: z.string().min(2).max(200),
  email: z.string().email().max(320),
  phone: z.string().min(6).max(40),
  age: z.number().int().min(1).max(120),
  location: z.string().min(1).max(200),
  education: z.string().max(2000),
  hasLaptop: z.boolean(),
  laptopSpecs: z.string().max(1000),
  experience: z.string().max(2000),
  motivation: z.string().min(5).max(4000),
  available12Months: z.boolean(),
  heardAbout: z.string().max(500),
});

export type AcademyApplicationInput = z.infer<typeof applicationSchema>;

export const notifyAcademyApplication = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => applicationSchema.parse(d))
  .handler(async ({ data }) => {
    const { queueMessage, getSetting } = await import("./billing.server");

    const reference = `CI-ACA-${data.id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
    const yesNo = (v: boolean) => (v ? "Yes" : "No");

    const body = `C IMPERIUM CREATIVE ACADEMY — new application

Reference: ${reference}
Name: ${data.fullName}
Email: ${data.email}
Phone / WhatsApp: ${data.phone}
Age: ${data.age}
Location: ${data.location}
Educational background: ${data.education || "—"}
Personal laptop: ${yesNo(data.hasLaptop)}
Laptop specifications: ${data.laptopSpecs || "—"}
Previous design experience: ${data.experience || "None stated"}
Available for the full 12 months: ${yesNo(data.available12Months)}
Heard about us via: ${data.heardAbout || "—"}

WHY THEY WANT TO JOIN
${data.motivation}

Review it here:
${process.env["SITE_URL"] ?? "https://www.cimperiumbrand.com"}/creative-academy#apply

All applications are subject to review and selection.`;

    // Designated studio inbox: quote_notifications.emails, else contact_email, else the public address.
    const notifySettings = await getSetting<{ emails?: string[] }>("quote_notifications");
    const contactEmail = await getSetting<string>("contact_email");
    const targets = (notifySettings?.emails?.length ? notifySettings.emails : [contactEmail ?? ""]).filter(
      Boolean,
    );
    const studioTargets = targets.length ? targets : ["info@cimperiumbrand.com"];

    const results: { to: string; ok: boolean }[] = [];
    for (const to of studioTargets) {
      const r = await queueMessage({
        channel: "email",
        template: "academy_application",
        to_address: to,
        subject: `New Creative Academy application — ${data.fullName} (${reference})`,
        body,
        related_type: "academy_application",
        related_id: data.id,
      });
      results.push({ to, ok: r.ok });
    }

    // Acknowledgement to the applicant (the on-site success screen shows immediately either way).
    const ack = await queueMessage({
      channel: "email",
      template: "academy_application_ack",
      to_address: data.email,
      subject: "We received your Creative Academy application",
      body: `Hi ${data.fullName.split(" ")[0]},

Thank you for applying to the C Imperium Creative Academy 2027 cohort.

Your application has been received. Every application is reviewed before admission offers are made, and we will contact you on ${data.phone} or at ${data.email} with the outcome.

Reference: ${reference}

Programme: 12 months — six months of structured training followed by a six-month compulsory internship.
Location: C Imperium, Jos, Plateau State.

LEARN. CREATE. PRACTISE. BECOME.

— C Imperium
Stand Out. Dominate.
https://www.cimperiumbrand.com`,
      related_type: "academy_application",
      related_id: data.id,
    });
    results.push({ to: data.email, ok: ack.ok });

    return { ok: results.some((r) => r.ok), results };
  });
