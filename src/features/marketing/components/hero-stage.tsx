import Image from "next/image"

export function HeroStage({ alt }: { alt: string }) {
  return (
    <div
      id="hero-stage"
      className="relative isolate h-full w-[120%] max-w-none transform-gpu overflow-hidden rounded-t-media bg-card lg:h-auto lg:min-h-[24rem] lg:w-[calc(100%+50vw)] lg:flex-none lg:[mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
    >
      <Image
        src="/images/studio/playerbay-hero.webp"
        alt={alt}
        width={1898}
        height={1640}
        loading="eager"
        fetchPriority="high"
        unoptimized
        className="absolute top-0 left-0 size-full max-w-none object-cover object-left-top lg:h-auto lg:w-[max(62vw,calc((100svh-13rem)*1.6))]"
      />
    </div>
  )
}
