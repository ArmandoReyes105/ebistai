import { Stage, Status } from "@/types/enums"
import { isTerminal } from "./application-rules"
import { daysBetween, pluralDays } from "./dates"
import { STAGE_FLOW } from "./stage-flow"

// Dates arrive as ISO strings from the API even though the type says Date.
export interface RowViewInput {
  stage: Stage
  status: Status
  dateApplied: Date | string
  lastProgressAt?: Date | string | null
}

export interface ApplicationRowView {
  closed: boolean
  isStale: boolean
  idleDays: number
  isOffer: boolean
  // Progress bar segments to fill, following the default stage flow.
  filledSegments: number
  // "04 oct"
  appliedLabel: string
  // Table column: "Hoy", "Ayer", "16 días", or the closing date when closed.
  progressLabel: string
  // Mobile card: "Sin avance · 16 días", "Avance · Hoy", "Cerrada · 17 oct".
  progressSummary: string
}

// "04 oct": 2-digit day, short month, no trailing dot. Same call the list
// always used; the separator ("04 oct" / "04-oct") follows the runtime's ICU.
export const formatShortDate = (date: Date) =>
  date
    .toLocaleDateString("es-MX", { day: "2-digit", month: "short" })
    .replace(".", "")

export const formatIdleDays = (days: number) =>
  days <= 0 ? "Hoy" : days === 1 ? "Ayer" : pluralDays(days)

// Everything the list row and the mobile card show beyond the raw fields.
export function getApplicationRowView(
  app: RowViewInput,
  staleThreshold: number,
  now: Date
): ApplicationRowView {
  const closed = isTerminal(app)
  const appliedAt = new Date(app.dateApplied)
  const progressAt = app.lastProgressAt
    ? new Date(app.lastProgressAt)
    : appliedAt
  const idleDays = daysBetween(progressAt, now)
  const isStale = !closed && idleDays >= staleThreshold

  const progressLabel = closed
    ? formatShortDate(progressAt)
    : formatIdleDays(idleDays)
  const progressSummary = closed
    ? `Cerrada · ${progressLabel}`
    : `${isStale ? "Sin avance" : "Avance"} · ${progressLabel}`

  return {
    closed,
    isStale,
    idleDays,
    isOffer: app.stage === Stage.Offer,
    filledSegments: STAGE_FLOW.indexOf(app.stage) + 1,
    appliedLabel: formatShortDate(appliedAt),
    progressLabel,
    progressSummary,
  }
}
