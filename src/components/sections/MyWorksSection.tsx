import { useState, useRef } from "react"
import { Play, X } from "lucide-react"

import pc1 from "@/assets/videos/pc1.mp4"
import pc2 from "@/assets/videos/pc2.mp4"
import pc3 from "@/assets/videos/pc3.mp4"
import pc4 from "@/assets/videos/pc4.mp4"
import pc5 from "@/assets/videos/pc5.mp4"
import pc6 from "@/assets/videos/pc6.mp4"
import pc7 from "@/assets/videos/pc7.mp4"
import pc8 from "@/assets/videos/pc8.mp4"
import pc9 from "@/assets/videos/pc9.mp4"

const videos = [
  { src: pc1, title: "Build #1" },
  { src: pc2, title: "Build #2" },
  { src: pc3, title: "Build #3" },
  { src: pc4, title: "Build #4" },
  { src: pc5, title: "Build #5" },
  { src: pc6, title: "Build #6" },
  { src: pc7, title: "Build #7" },
  { src: pc8, title: "Build #8" },
  { src: pc9, title: "Build #9" },
]

function VideoCard({ src, title, onClick }: { src: string; title: string; onClick: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const captured = useRef(false)

  const handleLoadedMetadata = () => {
    const video = videoRef.current
    if (!video || captured.current) return
    video.currentTime = 1
  }

  const handleSeeked = () => {
    const video = videoRef.current
    if (!video || captured.current) return
    captured.current = true
    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    video.poster = canvas.toDataURL("image/jpeg")
    video.currentTime = 0
  }

  return (
    <div
      className="group relative rounded-lg overflow-hidden bg-card border border-border cursor-pointer hover:border-primary/50 transition-colors"
      onClick={onClick}
    >
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="metadata"
        className="w-full h-full object-cover"
        onLoadedMetadata={handleLoadedMetadata}
        onSeeked={handleSeeked}
        onMouseEnter={(e) => e.currentTarget.play()}
        onMouseLeave={(e) => {
          e.currentTarget.pause()
          e.currentTarget.currentTime = 0
        }}
      />
      <div className="absolute inset-0 bg-black/50 group-hover:bg-black/30 transition-colors flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border border-white/40 backdrop-blur-sm bg-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
          <Play className="h-5 w-5 text-white ml-0.5" />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <p className="text-sm font-medium">{title}</p>
      </div>
    </div>
  )
}

export default function MyWorksSection() {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)

  return (
    <section id="mis-trabajos" className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-4xl md:text-5xl font-bold">
            Mis <span className="gradient-text">Trabajos</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
            Algunos de los armados y setups que pasaron por mis manos. Cada PC es única y está pensada para rendir al máximo.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-4 max-h-[100vh] auto-rows-fr">
          {videos.map((video, index) => (
            <VideoCard
              key={index}
              src={video.src}
              title={video.title}
              onClick={() => setSelectedVideo(video.src)}
            />
          ))}
        </div>
      </div>

      {/* Modal de video */}
      {selectedVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-primary transition-colors"
            onClick={() => setSelectedVideo(null)}
          >
            <X size={32} />
          </button>
          <video
            src={selectedVideo}
            controls
            autoPlay
            playsInline
            className="max-h-[90vh] max-w-full rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  )
}
