import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MessageCircle } from "lucide-react"
import pc_gamer from "@/assets/pc_GAMER.jpg"

interface HeroSectionProps {
  whatsappLink: (message: string) => string
}

export default function HeroSection({ whatsappLink }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resizeCanvas()

    const letters = "01"
    const fontSize = 14
    const colors = ["#4689da", "#6a5acd", "#aa39d3"] // blue → violet → purple
    let columns = Math.floor(canvas.width / fontSize)
    let drops = Array(columns).fill(1)
    // Assign a random color to each column
    let columnColors = Array.from({ length: columns }, () =>
      colors[Math.floor(Math.random() * colors.length)]
    )

    function draw() {
      if (!ctx || !canvas) return

      ctx.fillStyle = "rgba(0, 2, 20, 0.05)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.font = fontSize + "px monospace"

      for (let i = 0; i < drops.length; i++) {
        const text = letters[Math.floor(Math.random() * letters.length)]
        ctx.fillStyle = columnColors[i]
        ctx.fillText(text, i * fontSize, drops[i] * fontSize)

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0
          columnColors[i] = colors[Math.floor(Math.random() * colors.length)]
        }

        drops[i]++
      }
    }

    const interval = setInterval(draw, 33)

    const handleResize = () => {
      resizeCanvas()
      columns = Math.floor(canvas.width / fontSize)
      drops = Array(columns).fill(1)
      columnColors = Array.from({ length: columns }, () =>
        colors[Math.floor(Math.random() * colors.length)]
      )
    }
    window.addEventListener("resize", handleResize)

    return () => {
      clearInterval(interval)
      window.removeEventListener("resize", handleResize)
    }
  }, [])

  return (
    <section id="inicio" className="relative pt-32 pb-20 px-4 overflow-hidden">
      {/* Matrix Rain Background */}
      <div className="absolute inset-0 z-0">
        <canvas ref={canvasRef} className="w-full h-full" />
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/60 to-background/10" />
      </div>

      {/* Content */}
      <div className="container mx-auto relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <Badge className="bg-primary/20 text-primary border-primary/30">+15 años de experiencia</Badge>
            <h1 className="text-5xl md:text-6xl font-bold leading-tight text-balance">
              Servicio Técnico de PC & Gaming
            </h1>
            <p className="text-xl text-muted-foreground text-pretty">
              Reparación, mantenimiento, upgrade y venta de periféricos gamers. Soluciones profesionales para tu
              computadora.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-accent hover:bg-accent/90 text-lg h-14"
                onClick={() => window.open(whatsappLink("Hola! Necesito ayuda con mi PC"), "_blank")}
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Consultar por WhatsApp
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary/30 hover:bg-primary/10 text-lg h-14 bg-transparent"
                onClick={() => document.getElementById("mis-trabajos")?.scrollIntoView({ behavior: "smooth" })}
              >
                Ver Mis Trabajos
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-lg blur-3xl" />
            <img
              src={pc_gamer}
              alt="Gaming PC Setup"
              className="relative rounded-lg shadow-2xl w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
