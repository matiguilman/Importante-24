"use client"

import { releaseOnUnmount } from "@/lib/video"
import Link from "next/link"

import { useCallback,useEffect,useState,useRef } from "react"
import { ArrowLeft, ChevronUp, ChevronDown, Heart, Grid2X2, Play, Share2, MessageCircle, Clapperboard } from "lucide-react"
import { useWaNumber } from "@/lib/wa-context"
import "./viewer.css"

type Clip = {id:string, name:string, brand:string, video:string, image:string, price:string, models?:string[]}

function shuffledClips(items: Clip[], sharedId: string) {
  const order = [...items]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = order[i]
    order[i] = order[j]
    order[j] = temp
  }

  // A shared link starts with that watch, leaving every other clip in the queue.
  const shared = order.findIndex(clip => clip.id === sharedId)
  if (shared > 0) order.unshift(...order.splice(shared, 1))
  try {
    const last = sessionStorage.getItem("24-clon-first")
    if (shared < 0 && order.length > 1 && order[0].id === last) {
      order.push(order.shift()!)
    }
    if (order.length) sessionStorage.setItem("24-clon-first", order[0].id)
  } catch {
    // Private browsing may block storage. The shuffled queue still works.
  }
  return order
}

function Film({clip, active, onReady}:{clip:Clip, active:boolean, onReady:(id:string)=>void}) {
  const [original,setOriginal]=useState(false)
  const src=original ? clip.video : clip.video.replace("/clips/","/reels-v1/")
  const ref=useRef<HTMLVideoElement>(null)
  const attach = useCallback((video:HTMLVideoElement | null)=>{
    ref.current = video
    return releaseOnUnmount(video)
  },[])
  const [paused,pause]=useState(false)
  const [failed,fail]=useState(false)
  useEffect(()=>{
    const video=ref.current!
    // Promote the buffered element in place. Only the visible reel may play.
    if (!active) { video.pause(); return }
    video.muted=true
    const sync=()=>{
      if (paused || document.hidden) video.pause()
      else video.play().catch(error=>{if(error.name!=="AbortError") pause(true)})
    }
    sync()
    document.addEventListener("visibilitychange",sync)
    return ()=>{document.removeEventListener("visibilitychange",sync);video.pause()}
  },[active,paused,src])
  useEffect(()=>{
    if (!active || paused || failed) return
    const video=ref.current!
    // Skip speculative downloads for quick swipes and data-saving connections.
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection
    if (connection?.saveData) return
    const warm=()=>{
      if (!document.hidden && !video.paused && video.currentTime>=1.15 &&
          video.readyState>=HTMLMediaElement.HAVE_FUTURE_DATA) {
        onReady(clip.id)
        video.removeEventListener("timeupdate",warm)
      }
    }
    const resume=()=>{
      if (!document.hidden) video.addEventListener("timeupdate",warm)
    }
    resume()
    document.addEventListener("visibilitychange",resume)
    return ()=>{
      document.removeEventListener("visibilitychange",resume)
      video.removeEventListener("timeupdate",warm)
    }
  },[active,paused,failed,clip.id,onReady,src])
  return <button tabIndex={active?0:-1} aria-hidden={!active} aria-label={failed?"Reintentar":paused?"Reproducir":"Pausar"}
    onClick={()=>{
      if(failed){fail(false);pause(false);ref.current?.load();ref.current?.play().catch(()=>pause(true));return}
      pause(!paused)
    }} className="film">
    <video ref={attach} src={src} poster={clip.image} playsInline loop muted preload="auto"
      onError={()=>{
        if (!original) {setOriginal(true);pause(false)}
        else fail(true)
      }} onPlaying={()=>fail(false)}/>
    {failed?<span>Reintentar video</span>:paused?<span><Play/></span>:null}
  </button>
}

export default function Viewer({items}:{items:Clip[]}){
  const [order,setOrder]=useState<Clip[] | null>(null)
  const started=useRef(false)
  const [ready,setReady]=useState("")
  useEffect(()=>{
    const clear=()=>{ if (document.hidden) setReady("") }
    document.addEventListener("visibilitychange",clear)
    return ()=>document.removeEventListener("visibilitychange",clear)
  },[])
  const [index,setIndex]=useState(0)
  const [grid,setGrid]=useState(false)
  const [liked,setLiked]=useState<string[]>([])
  const [saved,setSaved]=useState(false)
  const [model,setModel]=useState("")
  const [notice,setNotice]=useState("")
  const feed=useRef<HTMLDivElement>(null)
  const families=(clip:Clip)=>clip.models ?? [clip.name.split(" · ")[0]]
  const models=[...new Set(items.flatMap(families))].sort()
  const visible=(order ?? []).filter(w=>(!saved||liked.includes(w.id))&&(!model||
    (model==="comparativas" ? !!w.models : families(w).includes(model))))
  const current=visible[index]
  useEffect(()=>{ setReady("") },[current?.id,grid])
  const warmNext=current && current.id===ready
  const number=useWaNumber()
  const key="24-clon"
  useEffect(()=>{
    try{
      const ids=JSON.parse(localStorage.getItem(key)||"[]")
      if(Array.isArray(ids)) setLiked(ids)
    }catch{}
    if (!started.current) {
      started.current=true
      setOrder(shuffledClips(items,location.hash.slice(1)))
    }
  },[items,key])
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
  if(!order) return <main className="cinema grid place-items-center" role="status">Cargando videos…</main>
  if(!items.length) return <main className="cinema p-8">Próximamente · <a href="/">Volver al catálogo</a></main>
  const label="Réplica · Clon"
  return <main className="cinema">
    <div className="stage">
      <header>
        <Link prefetch={false} aria-label="Volver al catálogo" href="/#catalogo"><ArrowLeft size={19}/>24Import</Link>
        <b>{label}</b>
        <button aria-label={grid?"Ver videos":"Cuadrícula"} onClick={()=>{setGrid(!grid);if(!visible.length){setSaved(false);setModel("")}}}>
          {grid?<Clapperboard/>:<Grid2X2/>}
        </button>
      </header>
      {grid?<div className="shelf">
        <div>{["Todos","Favoritos"].map((t,i)=><button key={t} aria-pressed={saved===!!i} onClick={()=>{setSaved(!!i);setIndex(0)}}>{t}</button>)}</div>
        <select aria-label="Filtrar por modelo" value={model} onChange={e=>{setModel(e.target.value);setIndex(0)}}>
          <option value="">Todos los modelos</option>
          {items.some(w=>w.models) && <option value="comparativas">Comparativas</option>}
          {models.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
        {!visible.length && <p>No tenés favoritos en esta selección. Tocá el corazón en un video para guardarlo acá.</p>}
        {visible.map((w,i)=><button key={w.id} onClick={()=>move(i)}>
          <img alt="" loading="lazy" src={w.image}/><small>{w.models?"Comparativa":w.brand} · {w.id}</small>{w.name}<strong>{w.price}</strong>
        </button>)}
      </div>:<>
        <div ref={feed} className="feed" onScroll={e=>{
          const el=e.currentTarget
          setIndex(Math.max(0,Math.min(visible.length-1,Math.round(el.scrollTop/el.clientHeight))))
        }}>
          {visible.map((w,i)=><section key={w.id}>
            {i===index || (warmNext && i===index+1) ? <Film clip={w} active={i===index} onReady={setReady}/> : Math.abs(i-index)===1 &&
              <img className="film" alt="" src={w.image} decoding="async"/>}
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
            <b>{current.models?"Comparativa":current.brand} · {current.id} · {index+1} / {visible.length}</b>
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