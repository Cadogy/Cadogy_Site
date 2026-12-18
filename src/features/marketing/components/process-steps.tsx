import { useId } from "react"
import Image from "next/image"
import { Check } from "lucide-react"

import { processSteps } from "../content"

export function ProcessSteps({
  detail,
}: {
  detail?: "examples" | "deliverables"
}) {
  const id = useId()
  return (
    <ol aria-label="Our process" className="grid lg:-mx-8 lg:grid-cols-3">
      {processSteps.map((step, index) => (
        <li
          key={step.title}
          aria-labelledby={`${id}-${index}`}
          className="border-t py-10 lg:border-t-0 lg:border-l lg:px-8 lg:py-4 lg:first:border-l-0"
        >
          <span className="text-h1 text-muted-foreground">{index + 1}</span>
          <h3 id={`${id}-${index}`} className="mt-8 text-h3">
            {step.title}
          </h3>
          <p className="mt-3 max-w-sm text-pretty text-muted-foreground">
            {step.body}
          </p>
          {detail === "examples" ? (
            <div className="relative isolate mt-8 aspect-15/8 transform-gpu overflow-hidden rounded-media bg-card">
              <Image
                src={step.example.image}
                alt={step.example.alt}
                fill
                sizes="(min-width: 1024px) 30vw, 100vw"
                quality={85}
                className="object-cover object-top"
              />
            </div>
          ) : null}
          {detail === "deliverables" ? (
            <div className="mt-8">
              <p className="text-sm text-muted-foreground">You get</p>
              <ul className="mt-3 grid gap-3">
                {step.deliverables.map((deliverable) => (
                  <li key={deliverable} className="flex items-start gap-3">
                    <Check
                      className="mt-1 size-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span className="text-pretty">{deliverable}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
