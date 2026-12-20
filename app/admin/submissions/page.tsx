import { updateSubmission } from "@/app/actions/admin";
import { ActionButton } from "@/components/admin/action-button";
import { PageHeader } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { data } from "@/lib/data";
import { formatDateTime, formatMoney } from "@/lib/format";
import { CONDITIONS, type SubmissionStatus } from "@/lib/types";

export const metadata = { title: "Submissions" };

const next: SubmissionStatus[] = ["reviewing", "accepted", "declined"];

export default async function AdminSubmissions() {
  const [subs, settings] = await Promise.all([data.adminListSubmissions(), data.getSettings()]);
  return (
    <>
      <PageHeader title="Submissions">Pairs people want to sell to you. Reply by email or WhatsApp, then record the outcome.</PageHeader>
      {subs.length ? (
        <ul className="flex flex-col gap-4">
          {subs.map((s) => (
            <li key={s.id} className="border border-line bg-cream p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-2xl">
                    {s.brand} {s.model}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {s.size} · {CONDITIONS[s.condition]?.label ?? s.condition} · asking {formatMoney(s.askingPrice, settings.currency)}
                  </p>
                </div>
                <Badge tone={s.status === "new" ? "ember" : s.status === "declined" ? "alert" : "neutral"}>{s.status}</Badge>
              </div>
              {s.notes ? <p className="mt-3 max-w-2xl text-sm text-ink-soft">{s.notes}</p> : null}
              {s.photos.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.photos.map((src, i) =>
                    src.startsWith("http") ? (
                      <a key={src} href={src} target="_blank" rel="noopener" className="block size-20 overflow-hidden border border-line">
                        {/* eslint-disable-next-line @next/next/no-img-element -- private signed URL, short-lived */}
                        <img src={src} alt={`Photo ${i + 1}`} className="size-full object-cover" />
                      </a>
                    ) : (
                      <span key={src} className="border border-line px-2 py-1 text-xs text-ink-soft">
                        {src}
                      </span>
                    ),
                  )}
                </div>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
                <p className="text-ink-soft">
                  {s.name} · <a href={`mailto:${s.email}`} className="underline underline-offset-4">{s.email}</a> · {s.phone} · {formatDateTime(s.createdAt)}
                </p>
                <div className="flex gap-2">
                  {next
                    .filter((st) => st !== s.status)
                    .map((st) => (
                      <ActionButton key={st} action={updateSubmission.bind(null, s.id, st)}>
                        {st === "reviewing" ? "Reviewing" : st === "accepted" ? "Accept" : "Decline"}
                      </ActionButton>
                    ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-line bg-cream px-5 py-10 text-center text-sm text-ink-soft">No submissions yet.</p>
      )}
    </>
  );
}
