"use client"

import { createContext, useContext } from "react"

const WaContext = createContext("5491162152890")

export const WaProvider = WaContext.Provider

export function useWaNumber() {
  return useContext(WaContext)
}

export function productLink(number: string, watch: import("@/components/watch-card").Watch) {
  const message = `¡Hola, 24Import! Me interesa el ${watch.brand} · ${watch.name}${watch.price ? " (" + watch.price + ")" : ""}. ¿Tienen stock? Es para Navidad, ¿cuándo lo podría recibir?\n${watch.image}`
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
