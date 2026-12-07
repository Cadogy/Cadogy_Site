import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import { reissueInvoiceAction } from "../server/actions"
import { InvoiceActions } from "./invoice-actions"

vi.mock("../server/actions", () => ({
  chargeSavedCardAction: vi.fn(),
  duplicateInvoiceAction: vi.fn(),
  invoiceCommandAction: vi.fn(),
  recordPaymentAction: vi.fn(),
  reissueInvoiceAction: vi.fn(async () => ({
    ok: false,
    message: "An invoice with recorded payments cannot be voided",
  })),
  sendReminderAction: vi.fn(),
}))
vi.mock("../server/credit-actions", () => ({ applyBalanceAction: vi.fn() }))
vi.mock("../server/team-actions", () => ({ resendInvoiceAction: vi.fn() }))

const renderActions = (status: "open" | "paid") =>
  render(
    <InvoiceActions
      invoiceId="inv_1"
      status={status}
      publicUrl="https://cadogy.com/invoice/abc"
      amountDue="$1,752.62"
      creditBalance={null}
    />
  )

describe("InvoiceActions void and reissue", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("voids and reissues an open invoice after confirming, and shows why it can't", async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true)
    )
    renderActions("open")

    await user.click(screen.getByRole("button", { name: "Void and reissue" }))

    await waitFor(() =>
      expect(reissueInvoiceAction).toHaveBeenCalledWith("inv_1")
    )
    expect(
      await screen.findByText(
        "An invoice with recorded payments cannot be voided"
      )
    ).toBeInTheDocument()
  })

  it("does nothing when the confirmation is cancelled", async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      "confirm",
      vi.fn(() => false)
    )
    vi.mocked(reissueInvoiceAction).mockClear()
    renderActions("open")

    await user.click(screen.getByRole("button", { name: "Void and reissue" }))

    expect(reissueInvoiceAction).not.toHaveBeenCalled()
  })

  it("isn't offered once an invoice is paid", () => {
    renderActions("paid")

    expect(
      screen.queryByRole("button", { name: "Void and reissue" })
    ).not.toBeInTheDocument()
  })
})
