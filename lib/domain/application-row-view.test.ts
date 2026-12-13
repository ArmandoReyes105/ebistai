import { describe, expect, it } from "vitest"
import { Stage, Status } from "@/types/enums"
import { getApplicationRowView } from "./application-row-view"

const NOW = new Date(2026, 9, 20, 12, 0)

const app = (
  overrides: Partial<{
    stage: Stage
    status: Status
    dateApplied: string
    lastProgressAt: string | null
  }> = {}
) => ({
  stage: Stage.Applied,
  status: Status.Active,
  dateApplied: new Date(2026, 9, 4, 9, 0).toISOString(),
  lastProgressAt: null,
  ...overrides,
})

describe("getApplicationRowView", () => {
  it("formats the applied date as day and short month", () => {
    // The separator depends on the ICU build, so only day and month are pinned.
    expect(getApplicationRowView(app(), 14, NOW).appliedLabel).toMatch(
      /^04[ -]oct$/
    )
  })

  it("falls back to the applied date when there is no progress yet", () => {
    const view = getApplicationRowView(app(), 14, NOW)
    expect(view.idleDays).toBe(16)
    expect(view.progressLabel).toBe("16 días")
  })

  it("marks an active application as stale from the threshold on", () => {
    const progress = new Date(2026, 9, 6, 9, 0).toISOString()
    expect(
      getApplicationRowView(app({ lastProgressAt: progress }), 14, NOW).isStale
    ).toBe(true)
    expect(
      getApplicationRowView(app({ lastProgressAt: progress }), 15, NOW).isStale
    ).toBe(false)
  })

  it("never marks a closed application as stale", () => {
    const view = getApplicationRowView(app({ status: Status.Rejected }), 1, NOW)
    expect(view.closed).toBe(true)
    expect(view.isStale).toBe(false)
  })

  it("labels today and yesterday by name", () => {
    const today = new Date(2026, 9, 20, 8, 0).toISOString()
    const yesterday = new Date(2026, 9, 19, 8, 0).toISOString()
    expect(
      getApplicationRowView(app({ lastProgressAt: today }), 14, NOW)
        .progressLabel
    ).toBe("Hoy")
    expect(
      getApplicationRowView(app({ lastProgressAt: yesterday }), 14, NOW)
        .progressLabel
    ).toBe("Ayer")
  })

  it("shows the closing date for a closed application", () => {
    const closedAt = new Date(2026, 9, 17, 8, 0).toISOString()
    const view = getApplicationRowView(
      app({ status: Status.Ignored, lastProgressAt: closedAt }),
      14,
      NOW
    )
    expect(view.progressLabel).toMatch(/^17[ -]oct$/)
    expect(view.progressSummary).toBe(`Cerrada · ${view.progressLabel}`)
  })

  it("summarises progress for the mobile card", () => {
    const recent = new Date(2026, 9, 17, 8, 0).toISOString()
    expect(
      getApplicationRowView(app({ lastProgressAt: recent }), 14, NOW)
        .progressSummary
    ).toBe("Avance · 3 días")
    expect(getApplicationRowView(app(), 14, NOW).progressSummary).toBe(
      "Sin avance · 16 días"
    )
  })

  it("fills the progress bar up to the current stage", () => {
    const view = getApplicationRowView(app({ stage: Stage.Offer }), 14, NOW)
    expect(view.isOffer).toBe(true)
    expect(view.filledSegments).toBe(5)
  })
})
