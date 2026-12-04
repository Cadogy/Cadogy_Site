"use client"

import { useState, useTransition } from "react"
import { ArrowDown, ArrowUp, Loader2, Plus, Send, Trash2 } from "lucide-react"

import type { ActionState } from "@/lib/action-state"
import { isOneOf } from "@/lib/is-one-of"
import { ActionMessage } from "@/components/ui/action-controls"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { PortalSection } from "@/components/portal/portal-section"

import { groupByCategory } from "../domain/catalog"
import { formatMoney } from "../domain/format"
import { CURRENCIES } from "../domain/schema"
import { calculateInvoiceTotals } from "../domain/totals"
import {
  deleteDraftAction,
  issueInvoiceAction,
  previewDraftAction,
  saveDraftAction,
} from "../server/actions"
import {
  editorToDraft,
  isBlankLine,
  lineFromCatalog,
  type CatalogOption,
  type EditorLine,
  type EditorState,
} from "./editor-model"
import { PaymentTermsSuggestions, TERMS_SUGGESTIONS_ID } from "./service-fields"

type ClientOption = {
  readonly id: string
  readonly label: string
  readonly currency: EditorState["currency"]
  readonly termsDays: number
}

const newLine = (key = crypto.randomUUID()): EditorLine => ({
  key,
  description: "",
  quantity: "1",
  unitPrice: "",
})

const isDiscountType = isOneOf(["none", "percent", "amount"] as const)

export function InvoiceEditor({
  invoiceId,
  initial,
  clients,
  catalog,
}: {
  invoiceId: string
  initial: EditorState
  clients: readonly ClientOption[]
  catalog: readonly CatalogOption[]
}) {
  const [state, setState] = useState<EditorState>(
    initial.lineItems.length > 0
      ? initial
      : { ...initial, lineItems: [newLine("first-line")] }
  )
  const [feedback, setFeedback] = useState<ActionState>(null)
  const [pending, startTransition] = useTransition()

  const draft = editorToDraft(state)
  const totals = draft.ok
    ? calculateInvoiceTotals({ ...draft.value, payments: [] })
    : null
  const money = (amount: number) => formatMoney(amount, state.currency)

  const update = <K extends keyof EditorState>(key: K, value: EditorState[K]) =>
    setState((current) => ({ ...current, [key]: value }))

  const updateLine = (
    key: string,
    field: keyof Omit<EditorLine, "key">,
    value: string
  ) =>
    setState((current) => ({
      ...current,
      lineItems: current.lineItems.map((line) =>
        line.key === key ? { ...line, [field]: value } : line
      ),
    }))

  const inCurrency = catalog.filter((item) => item.currency === state.currency)
  const otherCurrencies = catalog.length - inCurrency.length
  const catalogGroups = groupByCategory(
    inCurrency,
    inCurrency.flatMap((item) =>
      item.categoryId && item.categoryName
        ? [{ id: item.categoryId, name: item.categoryName }]
        : []
    )
  )

  const addFromCatalog = (id: string) => {
    const option = catalog.find((item) => item.id === id)
    if (!option) return
    const line = lineFromCatalog(option, crypto.randomUUID())
    setState((current) => ({
      ...current,
      lineItems: [
        ...current.lineItems.filter((existing) => !isBlankLine(existing)),
        line,
      ],
    }))
  }

  const changeClient = (clientId: string) => {
    const client = clients.find((option) => option.id === clientId)
    setState((current) => ({
      ...current,
      clientId,
      ...(client
        ? { currency: client.currency, termsDays: String(client.termsDays) }
        : {}),
    }))
  }

  const moveLine = (index: number, by: -1 | 1) =>
    setState((current) => {
      const target = index + by
      if (target < 0 || target >= current.lineItems.length) return current
      const lines = [...current.lineItems]
      const [moved] = lines.splice(index, 1)
      if (moved) lines.splice(target, 0, moved)
      return { ...current, lineItems: lines }
    })

  const removeLine = (key: string) =>
    setState((current) => ({
      ...current,
      lineItems: current.lineItems.filter((line) => line.key !== key),
    }))

  const run = (action: (payload: unknown) => Promise<ActionState>) => {
    if (!draft.ok) {
      setFeedback({ ok: false, message: draft.error })
      return
    }
    startTransition(async () => setFeedback(await action(draft.value)))
  }

  const confirmIssue = () => {
    if (
      window.confirm(
        "Issue this invoice and email it to the client? It can't be edited afterwards."
      )
    ) {
      run((payload) => issueInvoiceAction(invoiceId, payload))
    }
  }

  const confirmDelete = () => {
    if (window.confirm("Delete this draft permanently?")) {
      startTransition(async () => {
        const result = await deleteDraftAction(invoiceId)
        if (result) setFeedback(result)
      })
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
      <div className="grid gap-12">
        <PortalSection title="Details">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="clientId" label="Client" className="sm:col-span-3">
              {(control) => (
                <Select
                  {...control}
                  value={state.clientId}
                  onChange={(event) => changeClient(event.target.value)}
                >
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="currency" label="Currency">
              {(control) => (
                <Select
                  {...control}
                  value={state.currency}
                  onChange={(event) => {
                    const currency = CURRENCIES.find(
                      (value) => value === event.target.value
                    )
                    if (currency) update("currency", currency)
                  }}
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency}>{currency}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="termsDays" label="Payment terms (days)">
              {(control) => (
                <Input
                  {...control}
                  inputMode="numeric"
                  list={TERMS_SUGGESTIONS_ID}
                  value={state.termsDays}
                  onChange={(event) => update("termsDays", event.target.value)}
                />
              )}
            </Field>
            <Field id="taxRate" label="Tax rate (%)" optional>
              {(control) => (
                <Input
                  {...control}
                  inputMode="decimal"
                  value={state.taxRate}
                  onChange={(event) => update("taxRate", event.target.value)}
                />
              )}
            </Field>
            <Field
              id="dueDate"
              label="Due date"
              optional
              className="sm:col-span-2"
              hint="Set a fixed date instead of counting the payment terms from the issue date."
            >
              {(control) => (
                <Input
                  {...control}
                  type="date"
                  value={state.dueDate}
                  onChange={(event) => update("dueDate", event.target.value)}
                />
              )}
            </Field>
          </div>
        </PortalSection>

        <PaymentTermsSuggestions />
        <PortalSection title="Line items">
          <div className="hidden grid-cols-[1fr_90px_140px_132px] gap-3 pb-3 text-meta md:grid">
            <span>Description</span>
            <span>Qty</span>
            <span>Unit price</span>
            <span className="sr-only">Reorder or remove</span>
          </div>
          <ol className="grid gap-4 md:gap-3 md:pb-4">
            {state.lineItems.map((line, index) => (
              <li
                key={line.key}
                className="grid grid-cols-2 gap-3 border-t pt-4 md:grid-cols-[1fr_90px_140px_132px] md:items-start md:border-0 md:pt-0"
              >
                <div className="col-span-2 grid gap-1.5 md:col-span-1">
                  <Label
                    htmlFor={`${line.key}-description`}
                    className="md:sr-only"
                  >
                    Line {index + 1} description
                  </Label>
                  <Textarea
                    id={`${line.key}-description`}
                    rows={1}
                    className="min-h-11 py-2.5"
                    value={line.description}
                    onChange={(event) =>
                      updateLine(line.key, "description", event.target.value)
                    }
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label
                    htmlFor={`${line.key}-quantity`}
                    className="md:sr-only"
                  >
                    Quantity
                  </Label>
                  <div className="relative">
                    <Input
                      id={`${line.key}-quantity`}
                      inputMode="decimal"
                      className={line.unit === "hour" ? "pr-10" : undefined}
                      value={line.quantity}
                      aria-describedby={
                        line.unit === "hour" ? `${line.key}-unit` : undefined
                      }
                      onChange={(event) =>
                        updateLine(line.key, "quantity", event.target.value)
                      }
                    />
                    {line.unit === "hour" ? (
                      <span
                        id={`${line.key}-unit`}
                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground"
                      >
                        hrs
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor={`${line.key}-price`} className="md:sr-only">
                    Unit price
                  </Label>
                  <Input
                    id={`${line.key}-price`}
                    inputMode="decimal"
                    placeholder="0.00"
                    value={line.unitPrice}
                    onChange={(event) =>
                      updateLine(line.key, "unitPrice", event.target.value)
                    }
                  />
                </div>
                <div className="col-span-2 flex justify-end md:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Move line ${index + 1} up`}
                    disabled={index === 0}
                    onClick={() => moveLine(index, -1)}
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Move line ${index + 1} down`}
                    disabled={index === state.lineItems.length - 1}
                    onClick={() => moveLine(index, 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove line ${index + 1}`}
                    onClick={() => removeLine(line.key)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-2 grid max-w-xl gap-4">
            <Field
              id="add-from-catalog"
              label="Add from your services"
              hint={
                catalog.length === 0
                  ? "No services in your catalog yet."
                  : otherCurrencies > 0
                    ? `${otherCurrencies} service${otherCurrencies === 1 ? "" : "s"} priced in other currencies ${otherCurrencies === 1 ? "is" : "are"} hidden.`
                    : undefined
              }
            >
              {(control) => (
                <Select
                  {...control}
                  value=""
                  disabled={inCurrency.length === 0}
                  onChange={(event) => addFromCatalog(event.target.value)}
                >
                  <option value="">Choose a service…</option>
                  {catalogGroups.map((group) => (
                    <optgroup
                      key={group.categoryId ?? "none"}
                      label={group.name}
                    >
                      {group.items.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} — {item.priceLabel}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </Select>
              )}
            </Field>
            <Button
              type="button"
              variant="outline"
              className="justify-self-start"
              onClick={() =>
                update("lineItems", [...state.lineItems, newLine()])
              }
            >
              <Plus className="size-4" aria-hidden="true" />
              Add custom line
            </Button>
          </div>
        </PortalSection>

        <PortalSection title="Discount and notes">
          <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
            <Field id="discountType" label="Discount">
              {(control) => (
                <Select
                  {...control}
                  value={state.discountType}
                  onChange={(event) => {
                    const discountType = event.target.value
                    if (isDiscountType(discountType))
                      update("discountType", discountType)
                  }}
                >
                  <option value="none">No discount</option>
                  <option value="percent">Percentage</option>
                  <option value="amount">Fixed amount</option>
                </Select>
              )}
            </Field>
            {state.discountType !== "none" ? (
              <Field
                id="discountValue"
                label={
                  state.discountType === "percent"
                    ? "Discount (%)"
                    : `Discount (${state.currency})`
                }
              >
                {(control) => (
                  <Input
                    {...control}
                    inputMode="decimal"
                    value={state.discountValue}
                    onChange={(event) =>
                      update("discountValue", event.target.value)
                    }
                  />
                )}
              </Field>
            ) : null}
          </div>
          <Field
            id="memo"
            label="Note to client"
            optional
            hint="Shown on the invoice, e.g. payment instructions."
          >
            {(control) => (
              <Textarea
                {...control}
                rows={3}
                value={state.memo}
                onChange={(event) => update("memo", event.target.value)}
              />
            )}
          </Field>
          <Field id="footer" label="Footer" optional>
            {(control) => (
              <Input
                {...control}
                value={state.footer}
                onChange={(event) => update("footer", event.target.value)}
              />
            )}
          </Field>
          <Field
            id="internalNotes"
            label="Internal notes"
            optional
            hint="Only visible to admins."
          >
            {(control) => (
              <Textarea
                {...control}
                rows={2}
                value={state.internalNotes}
                onChange={(event) =>
                  update("internalNotes", event.target.value)
                }
              />
            )}
          </Field>
        </PortalSection>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="grid gap-4 panel">
          <h2 className="text-lg font-medium">Summary</h2>
          {totals ? (
            <dl className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{money(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Discount</dt>
                <dd>−{money(totals.discount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tax</dt>
                <dd>{money(totals.tax)}</dd>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-medium">
                <dt>Total</dt>
                <dd>{money(totals.total)}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">
              {!draft.ok ? draft.error : null}
            </p>
          )}

          <ActionMessage state={feedback} />

          <div className="grid gap-2">
            <Button onClick={confirmIssue} disabled={pending}>
              {pending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              Issue and send
            </Button>
            <Button
              variant="outline"
              disabled={pending}
              onClick={() =>
                run((payload) => saveDraftAction(invoiceId, payload))
              }
            >
              Save draft
            </Button>
            <Button
              variant="outline"
              disabled={pending}
              onClick={() =>
                run((payload) => previewDraftAction(invoiceId, payload))
              }
            >
              Email me a preview
            </Button>
            <Button
              variant="ghost"
              className="text-destructive"
              disabled={pending}
              onClick={confirmDelete}
            >
              Delete draft
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
