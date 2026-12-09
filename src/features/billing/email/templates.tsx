import type { DetailRow } from "@/lib/email/components"
import { renderEmail } from "@/lib/email/render"

import type { BillingNotification } from "../application/ports"
import { DAY_MS, startOfUtcDay } from "../domain/dates"
import {
  clientDisplayName,
  formatDate,
  formatMoney,
  PAYMENT_METHOD_LABELS,
} from "../domain/format"
import { invoicePublicPath, type Invoice } from "../domain/invoice"
import {
  calculateInvoiceTotals,
  calculateLineTotal,
  sum,
} from "../domain/totals"
import { InvoiceEmail, type InvoiceEmailProps } from "./invoice-email"

type RenderInput = {
  readonly kind: BillingNotification["kind"]
  readonly invoice: Invoice
  readonly baseUrl: string
  /** Whether a PDF copy goes with the email. */
  readonly attached?: boolean
  /** For reminder wording: before, on or after the due date. */
  readonly now?: Date
  /** A draft preview for staff: links to the draft and says nothing was sent. */
  readonly preview?: boolean
}

type RenderedEmail = {
  readonly subject: string
  readonly html: string
  readonly text: string
}

const SHOWN_LINES = 4

const shorten = (text: string, max = 64) => {
  const line = text.split("\n")[0] ?? text
  return line.length > max ? `${line.slice(0, max - 1).trimEnd()}…` : line
}

const formatHourCount = (hours: number) => {
  const rounded = Math.round(hours * 100) / 100
  return `${rounded} ${rounded === 1 ? "hour" : "hours"}`
}

/** "Business Care: hosting, staging…" reads as "Business Care". */
const headline = (description: string) =>
  shorten(description.split(":")[0] ?? description)

const moreItems = (hidden: number): DetailRow[] =>
  hidden > 0
    ? [
        {
          label: `and ${hidden} more ${hidden === 1 ? "item" : "items"}`,
          value: "",
        },
      ]
    : []

/**
 * A short invoice lists its lines. A long one would show whichever lines
 * happen to come first, so it lists what was charged as a few groups: each
 * fixed charge by name, hourly work as one total, and work done at no charge,
 * and leaves the itemized lines to the invoice itself.
 */
const lineRows = (invoice: Invoice): DetailRow[] => {
  const money = (amount: number) => formatMoney(amount, invoice.currency)
  const items = invoice.lineItems
  if (items.length <= SHOWN_LINES)
    return items.map((item) => ({
      label: shorten(item.description),
      value: money(calculateLineTotal(item)),
    }))

  const hourly = items.filter((item) => item.unit === "hour")
  const charged = hourly.filter((item) => calculateLineTotal(item) > 0)
  const free = hourly.filter((item) => calculateLineTotal(item) === 0)
  const fixed = items.filter((item) => item.unit !== "hour")
  const hoursOf = (lines: typeof items) =>
    formatHourCount(sum(lines.map((item) => item.quantity)))
  const shownFixed = fixed.slice(0, SHOWN_LINES)

  return [
    ...shownFixed.map((item) => ({
      label: headline(item.description),
      value: money(calculateLineTotal(item)),
    })),
    ...moreItems(fixed.length - shownFixed.length),
    ...(charged.length > 0
      ? [
          {
            label: `Hourly work, ${hoursOf(charged)}`,
            value: money(sum(charged.map(calculateLineTotal))),
          },
        ]
      : []),
    ...(free.length > 0
      ? [
          {
            label: `Work at no charge, ${hoursOf(free)}`,
            value: money(0),
          },
        ]
      : []),
    {
      label: `Every one of the ${items.length} items is listed on the invoice.`,
      value: "",
    },
  ]
}

const discountLabel = (invoice: Invoice) =>
  invoice.discount?.type === "percent"
    ? `Discount (${invoice.discount.value / 100}%)`
    : "Discount"

/** The invoice in a few rows: its lines, then the totals. */
const summaryRows = (invoice: Invoice): DetailRow[] => {
  const totals = calculateInvoiceTotals(invoice)
  const money = (amount: number) => formatMoney(amount, invoice.currency)
  const paid = sum(invoice.payments.map((payment) => payment.amount))
  const adjusted = totals.discount > 0 || totals.tax > 0
  return [
    ...lineRows(invoice),
    ...(adjusted ? [{ label: "Subtotal", value: money(totals.subtotal) }] : []),
    ...(totals.discount > 0
      ? [{ label: discountLabel(invoice), value: `−${money(totals.discount)}` }]
      : []),
    ...(totals.tax > 0
      ? [
          {
            label: `Tax (${invoice.taxRateBps / 100}%)`,
            value: money(totals.tax),
          },
        ]
      : []),
    { label: "Total", value: money(totals.total), strong: true },
    ...(paid > 0 ? [{ label: "Paid", value: `−${money(paid)}` }] : []),
    ...(totals.credited > 0
      ? [{ label: "Credited", value: `−${money(totals.credited)}` }]
      : []),
    { label: "Amount due", value: money(totals.amountDue), strong: true },
  ]
}

const daysPastDue = (dueDate: Date, now: Date) =>
  Math.round(
    (startOfUtcDay(now).getTime() - startOfUtcDay(dueDate).getTime()) / DAY_MS
  )

export const renderBillingEmail = async (
  input: RenderInput
): Promise<RenderedEmail> => {
  const { invoice, baseUrl, attached = false, preview = false } = input
  const totals = calculateInvoiceTotals(invoice)
  const money = (amount: number) => formatMoney(amount, invoice.currency)
  const number = invoice.number ?? "draft"
  const due = invoice.dueDate ? formatDate(invoice.dueDate) : "on receipt"
  const client = invoice.clientSnapshot
  const firstName = client?.name.trim().split(/\s+/)[0]
  const greeting = `Hi ${firstName || "there"},`
  const url = preview
    ? `${baseUrl}/admin/billing/invoices/${invoice.id}`
    : `${baseUrl}${invoicePublicPath(invoice.publicToken)}`
  const pdfNote = attached ? " A PDF copy is attached." : ""
  const base = {
    baseUrl,
    reason: preview
      ? "This is a preview for the Cadogy team. The client hasn't been sent anything."
      : `You're receiving this because you're a billing contact for ${(client
          ? clientDisplayName(client)
          : "this account"
        ).replace(/\.$/, "")}.`,
    greeting,
    url,
    summary: summaryRows(invoice),
    closing: "Questions about this invoice? Reply to this email.",
  }

  const finish = async (
    subject: string,
    props: Omit<InvoiceEmailProps, keyof typeof base | "preview"> & {
      preview: string
    }
  ): Promise<RenderedEmail> => ({
    subject: preview ? `Preview: ${subject}` : subject,
    ...(await renderEmail(<InvoiceEmail {...base} {...props} />)),
  })

  if (input.kind === "issued") {
    const credit = sum(
      invoice.payments
        .filter((payment) => payment.method === "credit")
        .map((payment) => payment.amount)
    )
    if (credit > 0 && totals.amountDue === 0) {
      return finish(`Invoice ${number} from Cadogy — paid from your credit`, {
        preview: `Invoice ${number} for ${money(totals.total)} is paid in full from your account credit.`,
        eyebrow: `Invoice ${number}`,
        title: "Your invoice from Cadogy",
        intro: [
          `Invoice ${number} for ${money(totals.total)} is ready. It's been paid in full from your account credit, so there's nothing to pay.${pdfNote}`,
        ],
        amount: {
          label: "Paid from your credit",
          value: money(totals.total),
          note: "Nothing to pay",
        },
        cta: "View invoice",
      })
    }
    return finish(
      `Invoice ${number} from Cadogy — ${money(totals.amountDue)} due ${due}`,
      {
        preview: `${money(totals.amountDue)} due ${due}. View and pay online.`,
        eyebrow: `Invoice ${number}`,
        title: "Your invoice from Cadogy",
        intro: [
          credit > 0
            ? `Invoice ${number} for ${money(totals.total)} is ready. We applied ${money(credit)} of your account credit, so ${money(totals.amountDue)} is due ${due}.${pdfNote}`
            : `Invoice ${number} is ready. You can view, download or pay it online.${pdfNote}`,
        ],
        amount: {
          label: "Amount due",
          value: money(totals.amountDue),
          note: invoice.dueDate ? `Due ${due}` : "Due on receipt",
        },
        cta: "View and pay invoice",
      }
    )
  }

  if (input.kind === "reminder") {
    const days = invoice.dueDate
      ? daysPastDue(invoice.dueDate, input.now ?? new Date())
      : null
    const title =
      days === null
        ? `Invoice ${number} is waiting for payment`
        : days < 0
          ? `Invoice ${number} is due ${due}`
          : days === 0
            ? `Invoice ${number} is due today`
            : `Invoice ${number} is ${days} ${days === 1 ? "day" : "days"} overdue`
    return finish(
      `Reminder: invoice ${number} — ${money(totals.amountDue)} due ${due}`,
      {
        preview: `${money(totals.amountDue)} remains on invoice ${number}.`,
        eyebrow: "Payment reminder",
        title,
        intro: [
          days !== null && days > 0
            ? `Payment for invoice ${number} was due ${due}, and ${money(totals.amountDue)} remains. If something's holding it up, reply and let us know.`
            : `A friendly reminder that ${money(totals.amountDue)} remains due on invoice ${number}.`,
          `If you've already sent payment, thank you. You can ignore this message.${pdfNote}`,
        ],
        amount: {
          label: "Amount due",
          value: money(totals.amountDue),
          note: invoice.dueDate ? `Due ${due}` : "Due on receipt",
        },
        cta: "View and pay invoice",
      }
    )
  }

  if (input.kind === "autopay_failed") {
    return finish(
      `Action needed: payment for invoice ${number} didn't go through`,
      {
        preview: `We couldn't charge your saved card for invoice ${number}.`,
        eyebrow: `Invoice ${number}`,
        title: "Your payment didn't go through",
        intro: [
          `We couldn't charge your saved card for invoice ${number} (${money(totals.amountDue)}).${pdfNote}`,
        ],
        notice:
          "This usually means the card has expired or the bank declined it. You can pay online in a few seconds, and update your saved card from your billing page.",
        amount: {
          label: "Amount due",
          value: money(totals.amountDue),
          note: invoice.dueDate ? `Due ${due}` : "Due on receipt",
        },
        cta: "Pay invoice",
        secondary: {
          href: `${baseUrl}/dashboard/billing`,
          label: "Update your saved card",
        },
      }
    )
  }

  const latest = invoice.payments.at(-1)
  const received = money(latest?.amount ?? 0)
  const paidInFull = totals.amountDue === 0
  return finish(`Receipt for invoice ${number} — ${received} received`, {
    preview: `We received your payment of ${received}. Thank you.`,
    eyebrow: `Receipt · Invoice ${number}`,
    title: "Payment received",
    intro: [
      `We received your payment of ${received} for invoice ${number}. Thank you.${pdfNote}`,
    ],
    amount: {
      label: "Amount paid",
      value: received,
      note: [
        latest ? formatDate(latest.paidAt) : "",
        latest ? PAYMENT_METHOD_LABELS[latest.method] : "",
        paidInFull
          ? "Paid in full."
          : `Remaining balance: ${money(totals.amountDue)}.`,
      ]
        .filter(Boolean)
        .join(" · "),
    },
    cta: "View receipt",
  })
}
