import Image from "next/image"

import { siteConfig } from "@/config/site"

export function FaqContact() {
  return (
    <div className="mt-10">
      <div className="flex -space-x-2">
        {siteConfig.founders.map((founder) => (
          <Image
            key={founder.name}
            src={founder.image}
            alt={founder.name}
            width={48}
            height={48}
            className="size-12 rounded-full border-2 border-background object-cover"
          />
        ))}
      </div>
      <p className="mt-5 max-w-xs text-pretty text-muted-foreground">
        Still have a question? Ask us directly. One of the founders will answer.
      </p>
      <a
        href={`mailto:${siteConfig.email}`}
        className="mt-2 inline-flex min-h-11 items-center text-sm text-brand transition-colors hover:text-foreground"
      >
        {siteConfig.email}
      </a>
    </div>
  )
}
