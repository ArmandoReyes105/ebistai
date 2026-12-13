import { describe, expect, it } from "vitest"
import { getErrorMessage } from "@/lib/api/error-messages"
import { ApiError } from "@/lib/api/errors"

// BL-047: the edit forms send back the version they read. A stale save comes
// back as 409 concurrent_update and the form stays open showing this message.
describe("saving an edit that is out of date", () => {
  it("explains that something changed in the meantime", () => {
    const error = new ApiError(409, "Conflict", { code: "concurrent_update" })

    expect(getErrorMessage(error, "fallback")).toBe(
      "Algo cambió mientras tanto"
    )
  })

  it("asks to reload when the version is missing", () => {
    const error = new ApiError(422, "Unprocessable", {
      code: "version_required",
    })

    expect(getErrorMessage(error, "fallback")).toBe(
      "Recarga la página y vuelve a guardar."
    )
  })
})
