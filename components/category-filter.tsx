"use client"

import { cn } from "@/lib/utils"

interface CategoryFilterProps {
  query: string
  max: string
  onQuery: (query:string)=>void
  onMax: (max:string)=>void
  categories: string[]
  activeCategory: string
  onCategoryChange: (category: string) => void
}

export function CategoryFilter({
  categories,
  activeCategory,
  onCategoryChange, query, onQuery, max, onMax
}: CategoryFilterProps) {
  function resetPosition() {
    const start = document.getElementById("catalogo")
    if(start && start.getBoundingClientRect().top < 0) start.scrollIntoView({behavior:"instant"})
  }
  return (
    <div id="marcas" className="sticky top-16 z-40 border-b border-border bg-background py-2 sm:top-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-2 flex gap-2">
          <input type="search" aria-label="Buscar modelo o color" placeholder="Modelo o color" value={query}
            onChange={e=>{onQuery(e.target.value);resetPosition()}} className="min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-card px-3"/>
          <select aria-label="Precio máximo" value={max} onChange={e=>{onMax(e.target.value);resetPosition()}}
            className="min-h-11 max-w-[48%] rounded-xl border border-border bg-card px-2">
            <option value="">Precio máx.</option>
            {[170000,200000,250000,300000,350000].map(n=><option key={n} value={n}>Hasta ${n.toLocaleString("es-AR")}</option>)}
          </select>
        </div>
        <div className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto [scrollbar-width:none]" aria-label="Filtrar relojes por marca">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {onCategoryChange(category); resetPosition()}}
              aria-pressed={activeCategory === category}
              className={cn(
                "min-h-11 flex-shrink-0 snap-start rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300",
                activeCategory === category
                  ? "bg-navy text-ivory shadow-lg shadow-navy/15"
                  : "border border-border bg-card text-foreground hover:border-primary hover:bg-secondary"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
