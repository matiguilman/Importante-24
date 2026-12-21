"use client"

import { useRef, useState } from "react"
import { Expand, MessageCircle, X } from "lucide-react"
import { productLink, useWaNumber } from "@/lib/wa-context"

export interface Watch {
  id: string
  name: string
  brand: string
  image: string
  video?: string
  price?: string
}

interface WatchCardProps {
  watch: Watch
  eager?: boolean
}

export function WatchCard({ watch, eager = false }: WatchCardProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [video, setVideo] = useState(false)
  const [hover, setHover] = useState(false)
  const url = productLink(useWaNumber(), watch)
  const contact = (
    <a href={url} target="_blank" rel="noopener noreferrer" className="chat-link"
      aria-label={`Consultar ${watch.brand} ${watch.name} por WhatsApp`}>
      <MessageCircle size={17}/> WhatsApp
    </a>
  )
  return (
    <article className="flex min-w-0 flex-col">
      <button className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-black"
        aria-label={`Ver detalles de ${watch.name}`}
        onPointerEnter={e => setHover(e.pointerType === "mouse")}
        onPointerLeave={()=>setHover(false)}
        onClick={()=>{setHover(false); dialog.current?.showModal()}}>
        <img src={watch.image} alt={watch.name} loading={eager ? "eager" : "lazy"} className="absolute inset-0 size-full object-contain"/>
        {hover && watch.video && <video src={watch.video} muted loop autoPlay playsInline onError={()=>setHover(false)} className="absolute inset-0 size-full object-contain"/>}
        <span aria-hidden="true" className="holly"/>
        <span className="absolute right-2 bottom-2 rounded-full bg-white/15 p-2 text-white"><Expand size={15}/></span>
      </button>
      <p className="text-xs font-bold tracking-wide text-[#735624] uppercase">{watch.brand}</p>
      <h3 className="my-1 grow text-sm font-medium sm:text-base">{watch.name}</h3>
      <p className="mb-3 text-lg font-bold">{watch.price}</p>
      {contact}
      <dialog ref={dialog} aria-label={watch.name} onClose={()=>setVideo(false)}
        onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}
        className="fixed m-auto max-h-[94dvh] w-[min(94vw,460px)] rounded-2xl bg-card text-navy backdrop:bg-black/75">
        <div className="relative">
          <button aria-label="Cerrar detalles" onClick={()=>dialog.current?.close()} className="absolute top-2 right-2 z-10 grid size-11 place-items-center rounded-full bg-white"><X/></button>
          {video && watch.video ?
            <video className="h-[min(48dvh,450px)] w-full bg-black object-contain" src={watch.video} controls muted playsInline autoPlay onError={()=>setVideo(false)}/>
            : <img loading="lazy" className="h-[min(48dvh,450px)] w-full bg-black object-contain" alt={watch.name} src={watch.image}/>}
          <div className="p-5">
            {watch.video && <button className="float-right min-h-11 px-2 underline" onClick={()=>setVideo(!video)}>{video?"Ver foto":"Ver video"}</button>}
            <p className="text-sm">{watch.brand}</p>
            <h3 className="text-lg font-semibold">{watch.name}</h3>
            <p className="my-3 text-xl font-bold">{watch.price} ARS</p>
            {contact}
            <p className="mt-2 text-center text-sm">Consultá stock y entrega para Navidad.</p>
          </div>
        </div>
      </dialog>
    </article>
  )
}
