"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useTimeline } from "@/context/TimelineContext";
import { updateSprint } from "@/lib/services/sprintService";
import type { Sprint } from "@/lib/types/sprint";
import { toast } from "sonner";

export function SprintMeetingDetails({
  sprint,
  kind,
}: {
  sprint: Sprint;
  kind: "review" | "retrospective";
}) {
  const { refetch } = useTimeline();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const meeting = sprint[kind];
  const label = kind === "review" ? "Revue" : "Rétrospective";

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const fields = new FormData(event.currentTarget);
    const date = String(fields.get("date") ?? "");
    const notes = String(fields.get("notes") ?? "").trim();
    setSaving(true);
    try {
      await updateSprint(sprint.id, {
        [kind]: { date, notes },
        [kind === "review" ? "hasReview" : "hasRetrospective"]: Boolean(
          date || notes
        ),
      });
      setEditing(false);
      toast.success(`${label} enregistrée`);
      await refetch();
    } catch {
      toast.error(
        `Impossible d’enregistrer la réunion. Vos modifications restent disponibles.`
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-2 border-t pt-3 text-sm" aria-label={label}>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h4 className="font-semibold">{label}</h4>
        {!editing && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Modifier la ${label.toLowerCase()} de ${sprint.title}`}
            onClick={() => setEditing(true)}
          >
            {meeting?.date || meeting?.notes ? "Modifier" : "Renseigner"}
          </Button>
        )}
      </div>
      {editing ? (
        <form onSubmit={save} className="space-y-3">
          <label className="block">
            Date
            <input
              type="date"
              name="date"
              defaultValue={meeting?.date}
              className="mt-1 block w-full min-w-0 rounded-md border bg-background p-2"
            />
          </label>
          <label className="block">
            Compte rendu
            <textarea
              name="notes"
              rows={3}
              defaultValue={meeting?.notes}
              className="mt-1 block w-full rounded-md border bg-background p-2"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Enregistrement…" : "Enregistrer"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={saving}
              onClick={() => setEditing(false)}
            >
              Annuler
            </Button>
          </div>
        </form>
      ) : (
        <>
          <p className="text-muted-foreground">
            {meeting?.date ? (
              <time dateTime={meeting.date}>
                {meeting.date.split("-").reverse().join("/")}
              </time>
            ) : (
              "Date non renseignée"
            )}
          </p>
          {meeting?.notes && (
            <p className="whitespace-pre-wrap">{meeting.notes}</p>
          )}
        </>
      )}
    </section>
  );
}
