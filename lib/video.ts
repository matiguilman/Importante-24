// React calls this ref cleanup even when a playing element is removed mid-download.
export function releaseOnUnmount(video: HTMLVideoElement | null) {
  if (!video) return
  const src = video.getAttribute("src")
  return () => {
    // Strict Mode may reattach the same node immediately.
    queueMicrotask(() => {
      if (video.isConnected || video.getAttribute("src") !== src) return
      video.pause()
      video.removeAttribute("src")
      video.load()
    })
  }
}
