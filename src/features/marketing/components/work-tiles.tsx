import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FilterTabs } from "@/components/portal/portal-section"

import { caseStudies, type CaseStudy } from "../content"
import { filterWork, layoutWork, type WorkFilter } from "../work-layout"
import { STORY_TONES, StoryCard, storyFocus } from "./story-card"

const FILTERS: readonly {
  readonly filter: WorkFilter
  readonly label: string
  readonly href: string
}[] = [
  { filter: "all", label: "All", href: "/work" },
  { filter: "products", label: "Our products", href: "/work?show=products" },
  { filter: "client", label: "Client work", href: "/work?show=client" },
]

function StudyMeta({ study, tone }: { study: CaseStudy; tone: boolean }) {
  return (
    <>
      <p
        className={cn(
          "text-sm font-medium",
          tone ? "text-white/80" : "text-foreground"
        )}
      >
        {study.name}
      </p>
      <p
        className={cn(
          "mt-1 text-sm",
          tone ? "text-white/60" : "text-muted-foreground"
        )}
      >{`${study.relationship} · ${study.category}`}</p>
    </>
  )
}

function FeaturedStory({ study }: { study: CaseStudy }) {
  return (
    <li className="relative isolate grid transform-gpu reveal grid-cols-1 overflow-hidden rounded-media md:col-span-2 md:grid-cols-[2fr_3fr]">
      <div
        className={cn(
          "flex flex-col p-6 text-white sm:p-10",
          STORY_TONES[study.story.tone]
        )}
      >
        <StudyMeta study={study} tone />
        <p className="mt-8 text-h3 text-pretty text-white">{study.pullLine}</p>
        <h2 className="mt-10 text-pretty text-white/70 md:mt-auto md:pt-10">
          {study.story.headline}
        </h2>
        <Button
          asChild
          className="mt-8 self-start bg-white text-black hover:bg-white/90"
        >
          <Link
            href={`/work/${study.slug}`}
            aria-label={`Read the ${study.name} case study`}
          >
            Read the story
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <div className="relative aspect-16/10 md:aspect-auto md:min-h-[30rem]">
        <Image
          src={study.story.image ?? study.image}
          alt={study.imageAlt}
          fill
          sizes="(min-width: 1024px) 50vw, (min-width: 768px) 70vw, 100vw"
          quality={85}
          className={cn(
            "object-cover",
            study.story.featuredFocus ?? storyFocus(study)
          )}
        />
      </div>
    </li>
  )
}

function StoryTile({ study }: { study: CaseStudy }) {
  return (
    <li className="flex reveal flex-col">
      <div
        className={cn(
          "relative isolate aspect-4/3 transform-gpu overflow-hidden rounded-media",
          STORY_TONES[study.story.tone]
        )}
      >
        <Image
          src={study.story.image ?? study.image}
          alt={study.imageAlt}
          fill
          sizes="(min-width: 1024px) 40vw, (min-width: 768px) 60vw, 100vw"
          quality={85}
          className={cn("object-cover", storyFocus(study))}
        />
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        <StudyMeta study={study} tone={false} />
        <h2 className="mt-3 text-h3 text-pretty">{study.story.headline}</h2>
        <Link
          href={`/work/${study.slug}`}
          aria-label={`Read the ${study.name} case study`}
          className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-2 text-sm text-brand transition-colors hover:text-foreground"
        >
          Read the story
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  )
}

export function WorkFilterTabs({ filter }: { filter: WorkFilter }) {
  return (
    <div className="mt-10 -mb-6 md:mt-12">
      <FilterTabs
        label="Filter case studies"
        items={FILTERS.map((item) => ({
          label: item.label,
          href: item.href,
          active: item.filter === filter,
        }))}
      />
    </div>
  )
}

export function WorkGrid({ filter }: { filter: WorkFilter }) {
  const tiles = layoutWork(filterWork(caseStudies, filter))
  return (
    <ul
      aria-label="Case studies"
      className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3"
    >
      {tiles.map(({ study, size }) =>
        size === "featured" ? (
          <FeaturedStory key={study.slug} study={study} />
        ) : size === "tile" ? (
          <StoryTile key={study.slug} study={study} />
        ) : (
          <StoryCard
            key={study.slug}
            study={study}
            headingLevel={2}
            className="reveal md:col-span-2 lg:col-span-3"
          />
        )
      )}
    </ul>
  )
}
