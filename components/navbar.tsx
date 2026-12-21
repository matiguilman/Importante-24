"use client"

import Link from "next/link"

import { useEffect, useState } from "react"
import { MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { useWaNumber } from "@/lib/wa-context"

const links = [
  { href: "#regalos", label: "Regalos" },
  { href: "#catalogo", label: "Catálogo" },
  { href: "#como-comprar", label: "Cómo comprar" },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const waNumber = useWaNumber()
  const message = encodeURIComponent(
    "Hola! Vi el especial de Navidad de 24Import. ¿Me ayudan a elegir un regalo y coordinar la entrega?"
  )

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={cn(
        "fixed inset-x-0 top-0 z-50 text-ivory transition-all duration-300",
        scrolled
          ? "border-b border-primary/25 bg-[#072b21] shadow-lg shadow-black/10 backdrop-blur-xl"
          : "bg-[#072b21]"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between sm:h-20">
          <a href="#" className="flex items-baseline" aria-label="24Import, ir al inicio">
            <span className="font-serif text-2xl font-bold tracking-tight text-ivory sm:text-3xl">
              24
            </span>
            <span className="font-serif text-2xl font-bold tracking-tight text-primary sm:text-3xl">
              Import<span className="hidden min-[365px]:inline"> ✦</span>
            </span>
          </a>

          <Link prefetch={false} href="/reels" className="whitespace-nowrap text-sm text-gold-light font-semibold">▶ Clon</Link>
          <div className="hidden items-center gap-8 lg:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-base font-medium text-ivory/78 transition hover:text-primary"
              >
                {link.label}
              </a>
            ))}
          </div>

          <a
            href={`https://wa.me/${waNumber}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-primary-foreground transition hover:bg-[#6ded9e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ivory sm:px-5 sm:text-base"
          >
            <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="sm:hidden">WhatsApp</span>
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </nav>
  )
}