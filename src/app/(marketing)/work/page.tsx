import { Suspense } from "react"
import type { Metadata } from "next"
import { CtaBand } from "@/features/marketing/components/cta-band"
import { FilteredWork } from "@/features/marketing/components/filtered-work"
import { PageHeader } from "@/features/marketing/components/page-header"
import {
  WorkFilterTabs,
  WorkGrid,
} from "@/features/marketing/components/work-tiles"

import { pageMetadata } from "@/lib/seo/page-metadata"
import { breadcrumbSchema } from "@/lib/seo/structured-data"
import { JsonLd } from "@/components/seo/json-ld"

export const metadata: Metadata = pageMetadata({
  title: "Work",
  description: "Software we've designed, built and still run in production.",
  path: "/work",
})

export default function WorkPage() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: "Work", path: "/work" }])]} />
      <PageHeader
        label="Work"
        signal="streaks"
        title="Software we've built"
        accent="and still run."
        lead="We'd rather show than tell. Here are our own products and the sites we build and look after for clients, from a live marketplace to a jewelry boutique's showroom."
      >
        <Suspense fallback={<WorkFilterTabs filter="all" />}>
          <FilteredWork
            views={{
              all: <WorkFilterTabs filter="all" />,
              products: <WorkFilterTabs filter="products" />,
              client: <WorkFilterTabs filter="client" />,
            }}
          />
        </Suspense>
      </PageHeader>
      <section className="border-t pt-12 pb-24 md:pt-16 md:pb-32">
        <div className="container-page">
          <Suspense fallback={<WorkGrid filter="all" />}>
            <FilteredWork
              views={{
                all: <WorkGrid filter="all" />,
                products: <WorkGrid filter="products" />,
                client: <WorkGrid filter="client" />,
              }}
            />
          </Suspense>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
