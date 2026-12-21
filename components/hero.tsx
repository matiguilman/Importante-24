"use client"

import { useState } from "react"
import { ArrowDown, ChevronLeft, ChevronRight, MessageCircle, Truck, MapPin, Wallet } from "lucide-react"
import { useWaNumber, productLink } from "@/lib/wa-context"
import { rolexAAAWatches, nautilusWatches, seamasterWatches, tagHeuerWatches } from "@/lib/watch-data"

const picks = [rolexAAAWatches[0], tagHeuerWatches[0], nautilusWatches[1], seamasterWatches[0]]
export function Hero() {
  const [index, setIndex] = useState(0)
  const number = useWaNumber()
  const watch = picks[index]
  return (
    <section className="festive text-ivory">
      <div className="mx-auto grid max-w-7xl items-center px-5 pt-28 sm:px-8 sm:pt-36 md:grid-cols-2">
        <div className="order-2 pb-8 text-center md:order-1 md:py-12 md:text-left">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[.23em] text-primary">✦ Especial de Navidad · 24Import ✦</p>
          <h1 className="font-serif text-[clamp(2.3rem,5.6vw,5rem)] leading-[1.04]">Esta Navidad,<br/><em className="text-gold-light">regalá tiempo</em></h1>
          <p className="mx-auto my-5 max-w-md text-base leading-relaxed text-ivory/80 md:mx-0 lg:text-lg">
            Relojes desde $160.000. Contanos para quién es el regalo y te ayudamos a elegir según tu presupuesto.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:justify-start">
            <a className="chat-link w-full sm:w-auto" target="_blank" rel="noopener noreferrer"
              href={`https://wa.me/${number}?text=${encodeURIComponent("¡Hola, 24Import! ¿Me ayudan a elegir un regalo de Navidad según mi presupuesto?")}`}>
              <MessageCircle size={20}/> Elegir por WhatsApp
            </a>
            <a href="#catalogo" className="inline-flex min-h-11 items-center gap-2 font-medium hover:text-primary">Ver catálogo <ArrowDown size={17}/></a>
          </div>
        </div>
        <div id="destacados" className="relative order-1 mb-3 flex flex-col items-center md:order-2 md:mb-0 md:pb-9">
          <img key={watch.id} src={watch.image} alt={watch.name} fetchPriority="high"
            className="size-[min(70vw,28svh)] object-contain md:size-[min(41vw,52vh,510px)]"/>
          {[-1,1].map(step => {
            const Icon = step < 0 ? ChevronLeft : ChevronRight
            return <button key={step} aria-label={step < 0 ? "Modelo anterior" : "Modelo siguiente"}
              onClick={()=>setIndex((index+step+picks.length)%picks.length)}
              className={`absolute top-[40%] grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/40 hover:border-primary ${step<0?"left-0":"right-0"}`}><Icon size={20}/></button>
          })}
          <div aria-live="polite" className="relative text-center text-sm">
            <p>{watch.brand} · {watch.name}</p>
            <a className="inline-flex min-h-10 items-center gap-2 font-semibold text-gold-light hover:underline" href={productLink(number,watch)} target="_blank" rel="noopener noreferrer">
              {watch.price} · Consultar este reloj <MessageCircle size={16}/>
            </a>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-x-10 gap-y-3 border-y border-white/10 bg-[#83132a] px-4 py-5 text-sm">
        <span className="flex items-center gap-2"><Truck size={18} className="text-primary"/>Envíos a todo el país</span>
        <span className="flex items-center gap-2"><MapPin size={18} className="text-primary"/>Entrega en mano en Buenos Aires</span>
        <span className="flex items-center gap-2"><Wallet size={18} className="text-primary"/>Efectivo o transferencia</span>
      </div>
    </section>
  )
}
