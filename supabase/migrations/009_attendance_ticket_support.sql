-- Allow ticket-only check-ins (where legacy event_passes / event_registrations rows do not exist)
-- to be recorded directly in public.event_attendance alongside tickets.checked_in_at.

ALTER TABLE public.event_attendance
  ALTER COLUMN registration_id DROP NOT NULL,
  ALTER COLUMN pass_id DROP NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_event_attendance_unique_ticket
  ON public.event_attendance(ticket_id)
  WHERE ticket_id IS NOT NULL;
