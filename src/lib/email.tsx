import "server-only"

import { Resend } from "resend"

import { env } from "@/env"
import { siteConfig } from "@/config/site"

import { ActionEmail } from "./email/action-email"
import type { DetailRow } from "./email/components"
import { renderEmail } from "./email/render"

type EmailAttachment = {
  readonly filename: string
  readonly content: Buffer
}

type OutgoingEmail = {
  readonly to: string | readonly string[]
  /** Blind copies: recipients in `to` never see these addresses. */
  readonly bcc?: readonly string[]
  readonly subject: string
  readonly html: string
  readonly text: string
  readonly replyTo?: string
  readonly attachments?: readonly EmailAttachment[]
  /** Extra headers, e.g. In-Reply-To and References to thread a conversation. */
  readonly headers?: Readonly<Record<string, string>>
}

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null

export const sendEmail = async (email: OutgoingEmail) => {
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY missing; skipped "${email.subject}"`)
    return
  }
  const { error } = await resend.emails.send({
    from: env.FROM_EMAIL,
    to: typeof email.to === "string" ? [email.to] : [...email.to],
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: email.replyTo ?? siteConfig.email,
    ...(email.bcc?.length ? { bcc: [...email.bcc] } : {}),
    ...(email.attachments?.length
      ? {
          attachments: email.attachments.map((attachment) => ({
            filename: attachment.filename,
            content: attachment.content,
          })),
        }
      : {}),
    ...(email.headers ? { headers: { ...email.headers } } : {}),
  })
  if (error)
    throw new Error(`Resend rejected "${email.subject}": ${error.message}`)
}

const ACCOUNT_REASON =
  "You're receiving this because of activity on your Cadogy account."
const TEAM_REASON = "Sent to the Cadogy team."

type ActionEmailInput = {
  readonly to: string | readonly string[]
  readonly subject: string
  readonly title: string
  readonly preview?: string
  readonly intro: string | readonly string[]
  readonly details?: readonly DetailRow[]
  readonly url: string
  readonly cta: string
  readonly outro: string
  readonly reason?: string
}

const sendActionEmail = async ({
  to,
  subject,
  title,
  preview,
  intro,
  details,
  url,
  cta,
  outro,
  reason = ACCOUNT_REASON,
}: ActionEmailInput) => {
  const paragraphs = typeof intro === "string" ? [intro] : intro
  const body = await renderEmail(
    <ActionEmail
      baseUrl={env.NEXT_PUBLIC_APP_URL}
      preview={preview ?? paragraphs[0] ?? subject}
      title={title}
      intro={paragraphs}
      details={details}
      url={url}
      cta={cta}
      outro={outro}
      reason={reason}
    />
  )
  await sendEmail({ to, subject, ...body })
}

export const sendVerificationEmail = (email: string, url: string) =>
  sendActionEmail({
    to: email,
    subject: "Verify your email address",
    title: "Confirm your email",
    intro:
      "Confirm your email address to finish setting up your Cadogy account. The link expires in 24 hours.",
    url,
    cta: "Verify email",
    outro: "If you didn't create an account, you can ignore this email.",
    reason:
      "You're receiving this because this address was used to create a Cadogy account.",
  })

export const sendPasswordResetEmail = (email: string, url: string) =>
  sendActionEmail({
    to: email,
    subject: "Reset your password",
    title: "Reset your password",
    intro:
      "We received a request to reset the password for your Cadogy account. The link expires in one hour.",
    url,
    cta: "Reset password",
    outro:
      "If you didn't ask for this, you can ignore this email. Your password won't change.",
  })

export const sendExistingAccountNotice = (email: string) =>
  sendActionEmail({
    to: email,
    subject: "Someone tried to create an account with your email",
    title: "You already have an account",
    intro:
      "Someone just tried to register a Cadogy account with this email address. You already have one, so nothing was created.",
    url: `${env.NEXT_PUBLIC_APP_URL}/login`,
    cta: "Sign in",
    outro:
      "If this was you, sign in or reset your password from the sign-in page. If it wasn't, you can ignore this email.",
  })

export const sendAccountLockedNotice = (email: string) =>
  sendActionEmail({
    to: email,
    subject: "We paused password sign-in on your account",
    title: "Password sign-in is paused",
    intro:
      "There were 10 failed attempts to sign in to your Cadogy account with a password in the last 15 minutes, so we've paused password sign-in for 15 minutes.",
    url: `${env.NEXT_PUBLIC_APP_URL}/forgot-password`,
    cta: "Reset your password",
    outro:
      "If this was you, wait 15 minutes and try again, or sign in with a passkey. If it wasn't, reset your password now.",
  })

export const sendMagicLinkEmail = (email: string, url: string) =>
  sendActionEmail({
    to: email,
    subject: "Your Cadogy sign-in link",
    title: "Sign in to Cadogy",
    intro:
      "Use the button below to sign in. The link works once and expires in 15 minutes.",
    url,
    cta: "Sign in",
    outro:
      "If you didn't ask for this, you can ignore this email. No one can sign in without the link.",
  })

export const sendMagicLinkDeclinedEmail = (email: string) =>
  sendActionEmail({
    to: email,
    subject: "Sign in with your password and second factor",
    title: "Sign in the usual way",
    intro:
      "Someone asked for a sign-in link for your Cadogy account. Your account is protected by an authenticator app or a passkey, and a sign-in link would skip it, so we didn't send one.",
    url: `${env.NEXT_PUBLIC_APP_URL}/login`,
    cta: "Go to sign in",
    outro:
      "Sign in with your password and authenticator code, or with your passkey. If you didn't ask for a link, you can ignore this email.",
  })

const securityUrl = () => `${env.NEXT_PUBLIC_APP_URL}/account/security`

export const sendSecurityNotice = ({
  to,
  subject,
  title,
  intro,
  details,
}: {
  readonly to: string
  readonly subject: string
  readonly title?: string
  readonly intro: string
  readonly details?: readonly DetailRow[]
}) =>
  sendActionEmail({
    to,
    subject,
    title: title ?? subject,
    intro,
    details,
    url: securityUrl(),
    cta: "Review your security settings",
    outro:
      "If this wasn't you, reset your password and sign out of other devices right away, then reply to this email so we can help.",
  })

export const sendEmailChangeConfirmation = (
  email: string,
  newEmail: string,
  url: string
) =>
  sendActionEmail({
    to: email,
    subject: "Confirm your new email address",
    title: "Confirm your new email address",
    intro: `Someone asked to change the email on your Cadogy account to ${newEmail}. Confirm below and we'll send a verification link to the new address.`,
    url,
    cta: "Confirm the change",
    outro:
      "If you didn't ask for this, ignore this email and your address stays the same. Then change your password.",
  })

export const sendDeleteAccountConfirmation = (email: string, url: string) =>
  sendActionEmail({
    to: email,
    subject: "Confirm deleting your Cadogy account",
    title: "Confirm account deletion",
    intro:
      "You asked to delete your Cadogy account. This signs you out everywhere and removes your login. Your paid invoices stay on record, as the law requires.",
    url,
    cta: "Delete my account",
    outro:
      "If you didn't ask for this, ignore this email and change your password.",
  })

export const sendTeamInvite = (
  email: string,
  details: { readonly company: string; readonly role: "billing" | "viewer" }
) =>
  sendActionEmail({
    to: email,
    subject: `You now have access to ${details.company} on Cadogy`,
    title: `You've been added to ${details.company}`,
    intro:
      details.role === "billing"
        ? `You're now a billing contact on ${details.company}'s Cadogy account. You'll receive invoices and can pay them, manage saved cards and invite your team.`
        : `You've been added to ${details.company}'s Cadogy account. You can see invoices, statements and support requests.`,
    url: `${env.NEXT_PUBLIC_APP_URL}/register`,
    cta: "Sign in or create your account",
    outro: `Use this email address (${email}) so everything appears automatically.`,
    reason: `You're receiving this because ${details.company} added you to their Cadogy account.`,
  })

export const sendAccessRequest = (
  to: readonly string[],
  details: {
    readonly requester: string
    readonly company: string
    readonly invoiceNumber: string
    readonly approveUrl: string
  }
) =>
  sendActionEmail({
    to,
    subject: `${details.requester} asked to see ${details.company}'s invoices`,
    title: `${details.requester} asked for access`,
    preview: `${details.requester} wants access to your Cadogy account.`,
    intro: `${details.requester} opened invoice ${details.invoiceNumber} and asked to add it to their Cadogy account. Approving lets them see ${details.company}'s invoices, statements and support requests as a viewer.`,
    url: details.approveUrl,
    cta: "Review the request",
    outro:
      "If you don't recognize this person, decline the request. The link expires in 7 days.",
    reason: `You're receiving this because you manage ${details.company}'s Cadogy account.`,
  })

export const sendAccessApproved = (email: string, company: string) =>
  sendActionEmail({
    to: email,
    subject: `You now have access to ${company} on Cadogy`,
    title: `You now have access to ${company}`,
    intro: `Your request was approved. ${company}'s invoices now appear in your Cadogy dashboard.`,
    url: `${env.NEXT_PUBLIC_APP_URL}/dashboard/billing`,
    cta: "Open your dashboard",
    outro: "Questions? Reply to this email.",
  })

export const sendUnappliedPaymentAlert = (details: {
  readonly reference: string
  readonly amount: string
  readonly url: string
}) =>
  sendActionEmail({
    to: siteConfig.email,
    subject: `Card payment of ${details.amount} added to credit`,
    title: `${details.amount} added to a client's credit`,
    intro: `A card payment on ${details.reference} included ${details.amount} more than was owed (the invoice was already paid, voided or paid down another way). It's been added to the client's credit balance and will be used on their next invoice.`,
    url: details.url,
    cta: "Open the client",
    outro: "To return the money instead, refund it in Stripe.",
    reason: TEAM_REASON,
  })

export const sendDisputeAlert = (details: {
  readonly invoiceNumber: string
  readonly amount: string
  readonly url: string
  readonly outcome: "opened" | "won" | "lost"
}) => {
  const subject =
    details.outcome === "opened"
      ? `Dispute opened on ${details.invoiceNumber}`
      : `Dispute ${details.outcome} on ${details.invoiceNumber}`
  return sendActionEmail({
    to: siteConfig.email,
    subject,
    title: subject,
    intro:
      details.outcome === "opened"
        ? `The card payment of ${details.amount} on ${details.invoiceNumber} was disputed. Autopay is paused for this client. Respond with evidence in Stripe before the deadline.`
        : details.outcome === "won"
          ? `The dispute of ${details.amount} on ${details.invoiceNumber} was decided in your favor.`
          : `The dispute of ${details.amount} on ${details.invoiceNumber} was lost. It's recorded on the invoice as a refund.`,
    url: details.url,
    cta: "Open the invoice",
    outro: "Disputes are handled in the Stripe dashboard.",
    reason: TEAM_REASON,
  })
}
