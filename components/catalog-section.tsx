"use client"

import { WatchCard, Watch } from "./watch-card"

interface CatalogSectionProps {
  id: string
  brand: string
  watches: Watch[]
}

export function CatalogSection({ id, brand, watches }: CatalogSectionProps) {
  return (
    <section id={id} className="scroll-mt-48 py-6 sm:py-9">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-center justify-center gap-1 mb-5">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          <h2 className="festive-title text-xl sm:text-2xl md:text-3xl font-serif font-bold text-center tracking-wide">
            <span className="mx-3 uppercase">{brand}</span>
            <span className="ml-2 text-sm sm:text-base font-sans font-normal text-muted-foreground">
              AAA+
            </span>
          </h2>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>

        {/* Watch grid */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-7 md:grid-cols-3 xl:grid-cols-4">
          {watches.map((watch) => (
            <WatchCard key={watch.id} watch={watch} />
          ))}
        </div>
      </div>
    </section>
  )
}
