"use client"

import { useState, useEffect } from "react"
import { Gift, Truck, TreePine } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { useWaNumber } from "@/lib/wa-context"
import { CategoryFilter } from "@/components/category-filter"
import { CatalogSection } from "@/components/catalog-section"
import { Testimonials } from "@/components/testimonials"
import { Footer } from "@/components/footer"

import {
  categories,
  rolexAAAWatches,
  rolexAutoWatches,
  patekWatches,
  nautilusWatches,
  aquanautWatches,
  seamasterWatches,
  cartierWatches,
  tagHeuerWatches,
} from "@/lib/watch-data"

interface CatalogPageProps {
  scrollTo?: string
}

const groups = [
  ["rolex-aaa", "Rolex", rolexAAAWatches],
  ["rolex-auto", "Rolex Automáticos", rolexAutoWatches],
  ["patek-philippe", "Patek Philippe", patekWatches],
  ["patek-nautilus", "Patek Philippe — Nautilus", nautilusWatches],
  ["patek-aquanaut", "Patek Philippe — Aquanaut", aquanautWatches],
  ["omega-seamaster", "Omega — Seamaster", seamasterWatches],
  ["cartier", "Cartier", cartierWatches],
  ["tag-heuer", "Tag Heuer", tagHeuerWatches],
] as const

const normalize = (s:string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

export function CatalogPage({ scrollTo }: CatalogPageProps) {
  const [brand, setBrand] = useState("Todos")
  const [query, setQuery] = useState("")
  const [max, setMax] = useState("")
  const terms = normalize(query).trim().split(/\s+/)
  const results = groups.filter(([,title]) => brand === "Todos" || title.startsWith(brand))
    .map(([id,title,list])=>({id,title,watches:list.filter(w =>
      (!max || Number(w.price?.replace(/\D/g,"")) <= Number(max)) &&
      terms.every(term=>normalize(w.brand+" "+w.name).includes(term))
    )})).filter(group=>group.watches.length)
  const count = results.reduce((sum,g)=>sum+g.watches.length,0)
  const options = [brand === "Todos" ? "" : brand,query.trim(),max && "hasta $"+Number(max).toLocaleString("es-AR")].filter(Boolean).join(" ")
  const number = useWaNumber()
  const giftChat = (text:string) => `https://wa.me/${number}?text=${encodeURIComponent("¡Hola, 24Import! "+text)}`
  const url = `https://wa.me/${number}?text=${encodeURIComponent("¡Hola, 24Import! Busco un reloj para Navidad"+(options?" ("+options+")":"")+". ¿Qué modelos me recomiendan y cómo sería la entrega?")}`
  useEffect(()=>{
    if (scrollTo) document.getElementById(scrollTo)?.scrollIntoView({behavior:"instant"})
  },[scrollTo])

  return (
    <main>
      <Navbar/>
      <Hero/>
      <section id="regalos" className="gift-guide">
        <h2 className="font-serif text-3xl">✦ Regalos de Navidad ✦</h2>
        <div>
          <button onClick={()=>{
            setBrand("Todos")
            setQuery("")
            setMax("200000")
            document.getElementById("catalogo")?.scrollIntoView()
          }}><TreePine/><span>Hasta $200.000<small>Ver relojes dentro de mi presupuesto →</small></span></button>
          <a href={giftChat("Quiero regalar dos relojes. ¿Me ayudan a elegir dos modelos que combinen?")} target="_blank" rel="noopener noreferrer"><Gift/><span>Regalos en pareja<small>Elegí dos relojes por WhatsApp →</small></span></a>
          <a href={giftChat("¿Qué relojes puedo recibir antes de Navidad? Les paso mi localidad para confirmar la fecha.")} target="_blank" rel="noopener noreferrer"><Truck/><span>¿Llega para Navidad?<small>Preguntá por tu zona en WhatsApp →</small></span></a>
        </div>
      </section>
      <div id="catalogo" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-8 sm:px-8">
        <h2 className="font-serif text-3xl sm:text-4xl">Catálogo de relojes</h2>
        <a href="#como-comprar" className="text-sm underline underline-offset-4">Cómo comprar</a>
      </div>
      <div>
        <CategoryFilter categories={categories} activeCategory={brand} onCategoryChange={setBrand}
          query={query} onQuery={setQuery} max={max} onMax={setMax}/>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 pt-4 text-sm sm:px-8">
          <span aria-live="polite">{count} {count===1?"modelo":"modelos"} · Precios en ARS</span>
          {options && <button className="underline" onClick={()=>{setBrand("Todos");setQuery("");setMax("")}}>Limpiar filtros</button>}
          <a className="font-semibold text-[#096238] underline underline-offset-4 sm:ml-auto" href={url} target="_blank" rel="noopener noreferrer">Pedir recomendaciones por WhatsApp</a>
        </div>
        {!count && <div className="px-5 py-12 text-center">
          <p className="mb-4">No encontramos esa combinación. Te ayudamos a buscar una alternativa.</p>
          <a className="chat-link" href={url} target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
        </div>}
        {results.map(g=><CatalogSection key={g.id} id={g.id} brand={g.title} watches={g.watches}/>)}
      </div>
      <section id="como-comprar" className="festive px-5 pb-12 pt-24 text-center text-ivory">
        <h2 className="font-serif text-3xl">Cómo comprar</h2>
        <p className="mx-auto my-5 max-w-lg leading-relaxed">Tocá WhatsApp junto al reloj que te gusta. Ya vas a tener el modelo y la foto en el mensaje. Confirmamos stock, forma de pago y entrega en el chat. Consultá si podés pagar al recibir en tu zona.</p>
        <a className="chat-link" href={url} target="_blank" rel="noopener noreferrer">Hablar por WhatsApp</a>
      </section>
      <Testimonials/>
      <Footer/>
    </main>
  )
}
