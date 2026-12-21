import Viewer from "./viewer"
import clips from "./clips.json"

export const metadata = {
  title: "24Import · Relojes en video",
  robots: { index: false, follow: false }
}

export default function Reels() {
  return <Viewer items={clips}/>
}
