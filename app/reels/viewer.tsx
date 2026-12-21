"use client"

import { useEffect,useState,useRef } from "react"
import { ArrowLeft, ChevronUp, ChevronDown, Heart, Grid2X2, Play, Share2, MessageCircle, Clapperboard } from "lucide-react"
import { useWaNumber } from "@/lib/wa-context"
import "./viewer.css"

type Clip = {id:string, name:string, brand:string, video:string, image:string, price:string}

function Film({clip,active}:{clip:Clip,active:boolean}) {
  const ref=useRef<HTMLVideoElement>(null)
  const [paused,pause]=useState(false)
  const [failed,fail]=useState(false)
  useEffect(()=>{
    const video=ref.current!
    const sync=()=>{
      if (!active || document.hidden) video.pause()
      else if (!paused) video.play().catch(error=>{if(error.name==="NotAllowedError") pause(true)})
    }
    sync()
    document.addEventListener("visibilitychange",sync)
    return ()=>{document.removeEventListener("visibilitychange",sync);video.pause()}
  },[active,paused])
  return <button tabIndex={active?0:-1} aria-label={failed?"Reintentar":paused?"Reproducir":"Pausar"}
    onClick={()=>{
      if(failed){fail(false);ref.current?.load();ref.current?.play().catch(()=>pause(true));return}
      pause(!paused)
    }} className="film">
    <video ref={ref} src={clip.video} poster={clip.image} playsInline loop muted preload={active?"auto":"metadata"}
      onError={()=>fail(true)} onPlaying={()=>fail(false)}/>
    {failed?<span>Reintentar video</span>:paused?<span><Play/></span>:null}
  </button>
}

export default function Viewer({items}:{items:Clip[]}){
  const [index,setIndex]=useState(0)
  const [grid,setGrid]=useState(false)
  const [liked,setLiked]=useState<string[]>([])
  const [saved,setSaved]=useState(false)
  const [model,setModel]=useState("")
  const [notice,setNotice]=useState("")
  const feed=useRef<HTMLDivElement>(null)
  const family=(clip:Clip)=>clip.name.split(" · ")[0]
  const models=[...new Set(items.map(family))].sort()
  const visible=items.filter(w=>(!saved||liked.includes(w.id))&&(!model||family(w)===model))
  const current=visible[index]
  const number=useWaNumber()
  const key="24-clon"
  useEffect(()=>{
    try{
      const ids=JSON.parse(localStorage.getItem(key)||"[]")
      if(Array.isArray(ids)) setLiked(ids)
    }catch{}
    const i=items.findIndex(w=>w.id===location.hash.slice(1))
    if(i>=0) requestAnimationFrame(()=>move(i))
  },[key])
  useEffect(()=>{
    if(!grid && feed.current) feed.current.scrollTop=index*feed.current.clientHeight
  },[grid,saved,model])
  function move(i:number){
    if(i<0 || i>=visible.length) return
    setIndex(i)
    if(feed.current) feed.current.scrollTop=i*feed.current.clientHeight
    setGrid(false)
  }
  useEffect(()=>{
    const navigate=(e:KeyboardEvent)=>{
      if(grid||!["ArrowDown","ArrowUp"].includes(e.key)) return
      e.preventDefault()
      move(index+(e.key==="ArrowDown"?1:-1))
    }
    window.addEventListener("keydown",navigate)
    return ()=>window.removeEventListener("keydown",navigate)
  })
  useEffect(()=>{
    if(!notice)return
    const timer=setTimeout(()=>setNotice(""),2400)
    return ()=>clearTimeout(timer)
  },[notice])
  function favorite(){
    const ids=liked.includes(current.id)?liked.filter(v=>v!==current.id):[...liked,current.id]
    setLiked(ids)
    try{localStorage.setItem(key,JSON.stringify(ids))}catch{}
    if(saved){setGrid(true);setIndex(0)}
  }
  async function share(){
    const url=location.href.split("#")[0]+"#"+current.id
    try {
      if(navigator.share) await navigator.share({title:current.name,url})
      else if(navigator.clipboard){await navigator.clipboard.writeText(url);setNotice("Enlace copiado")}
      else window.prompt("Copiá el enlace del reloj",url)
    }catch(e){if((e as Error).name!=="AbortError") setNotice("No se pudo compartir")}
  }
  if(!items.length) return <main className="cinema p-8">Próximamente · <a href="/">Volver al catálogo</a></main>
  const label="Réplica · Clon"
  return <main className="cinema">
    <div className="stage">
      <header>
        <a aria-label="Volver al catálogo" href="/#catalogo"><ArrowLeft size={19}/>24Import</a>
        <b>{label}</b>
        <button aria-label={grid?"Ver videos":"Cuadrícula"} onClick={()=>{setGrid(!grid);if(!visible.length){setSaved(false);setModel("")}}}>
          {grid?<Clapperboard/>:<Grid2X2/>}
        </button>
      </header>
      {grid?<div className="shelf">
        <div>{["Todos","Favoritos"].map((t,i)=><button key={t} aria-pressed={saved===!!i} onClick={()=>{setSaved(!!i);setIndex(0)}}>{t}</button>)}</div>
        <select aria-label="Filtrar por modelo" value={model} onChange={e=>{setModel(e.target.value);setIndex(0)}}>
          <option value="">Todos los modelos</option>
          {models.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
        {!visible.length && <p>No tenés favoritos en esta selección. Tocá el corazón en un video para guardarlo acá.</p>}
        {visible.map((w,i)=><button key={w.id} onClick={()=>move(i)}>
          <img alt="" loading="lazy" src={w.image}/><small>{w.brand} · {w.id}</small>{w.name}<strong>{w.price}</strong>
        </button>)}
      </div>:<>
        <div ref={feed} className="feed" onScroll={e=>{
          const el=e.currentTarget
          setIndex(Math.max(0,Math.min(visible.length-1,Math.round(el.scrollTop/el.clientHeight))))
        }}>
          {visible.map((w,i)=><section key={w.id}>
            {Math.abs(i-index)<=1 && <Film clip={w} active={i===index}/>}
          </section>)}
        </div>
        {current && <>
          <aside>
            <button aria-label="Favorito" aria-pressed={liked.includes(current.id)} onClick={favorite}><Heart fill={liked.includes(current.id)?"currentColor":"none"}/></button>
            <button aria-label="Compartir" onClick={share}><Share2/></button>
            <button aria-label="Anterior" disabled={!index} onClick={()=>move(index-1)}><ChevronUp/></button>
            <button aria-label="Siguiente" disabled={index===visible.length-1} onClick={()=>move(index+1)}><ChevronDown/></button>
          </aside>
          <footer aria-live="polite">
            <b>{current.brand} · {current.id} · {index+1} / {visible.length}</b>
            <h1>{current.name}</h1>
            <strong>{current.price}</strong>
            <a className="chat-link" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${number}?text=${encodeURIComponent("¡Hola! Vi el video de "+current.brand+" "+current.name+" (réplica Clon, "+current.price+"). ¿Me confirman disponibilidad y entrega? Ref. "+current.id)}`}><MessageCircle size={18}/>Consultar por WhatsApp</a>
            <small>{index===visible.length-1?"Fin de la selección":"↑ Deslizá para ver el siguiente"}</small>
          </footer>
          {notice && <output>{notice}</output>}
        </>}
      </>}
    </div>
  </main>
}