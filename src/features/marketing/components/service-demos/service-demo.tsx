import type { Service } from "../../content"
import { HeadersDemo } from "./headers-demo"
import { PermissionDemo } from "./permission-demo"
import { ShipDemo } from "./ship-demo"
import { WebhookDemo } from "./webhook-demo"

export function ServiceDemo({ demo }: { demo: Service["demo"] }) {
  if (demo === "ship") return <ShipDemo />
  if (demo === "webhooks") return <WebhookDemo />
  if (demo === "permission") return <PermissionDemo />
  return <HeadersDemo />
}
