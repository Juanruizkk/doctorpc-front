import { useEffect, useRef } from "react"
import { Star } from "lucide-react"
import gsap from "gsap"

export interface Testimonial {
  name: string
  comment: string
  rating: number
  photo: string
  date: string
}

interface TestimonialsSectionProps {
  testimonials: Testimonial[]
}

// Import all review photos dynamically
const photoModules = import.meta.glob("@/assets/reviews/*.jpg", {
  eager: true,
  import: "default",
}) as Record<string, string>

function getPhoto(filename: string): string {
  const key = `/src/assets/reviews/${filename}`
  return photoModules[key] ?? ""
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="flex-shrink-0 w-[340px] p-5 rounded-2xl bg-card/60 border border-border/50 backdrop-blur-sm flex flex-col gap-4">
      <div className="flex gap-0.5">
        {[...Array(testimonial.rating)].map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
        ))}
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-5">
        {testimonial.comment}
      </p>
      <div className="flex items-center gap-3 mt-auto pt-3 border-t border-border/30">
        {getPhoto(testimonial.photo) ? (
          <img
            src={getPhoto(testimonial.photo)}
            alt={testimonial.name}
            className="w-9 h-9 rounded-full object-cover"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-sm font-semibold text-primary">
            {testimonial.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-foreground">{testimonial.name}</p>
          {testimonial.date && (
            <p className="text-xs text-muted-foreground">{testimonial.date}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function MarqueeRow({
  testimonials,
  direction,
}: {
  testimonials: Testimonial[]
  direction: "left" | "right"
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    // Wait for layout
    const frame = requestAnimationFrame(() => {
      const totalWidth = track.scrollWidth / 2

      gsap.set(track, { x: direction === "left" ? 0 : -totalWidth })

      tweenRef.current = gsap.to(track, {
        x: direction === "left" ? -totalWidth : 0,
        duration: totalWidth / 40,
        ease: "none",
        repeat: -1,
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      tweenRef.current?.kill()
    }
  }, [testimonials, direction])

  const handleMouseEnter = () => tweenRef.current?.pause()
  const handleMouseLeave = () => tweenRef.current?.resume()

  return (
    <div
      className="overflow-hidden"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={trackRef} className="flex gap-5 w-max">
        {testimonials.map((t, i) => (
          <TestimonialCard key={`a-${i}`} testimonial={t} />
        ))}
        {testimonials.map((t, i) => (
          <TestimonialCard key={`b-${i}`} testimonial={t} />
        ))}
      </div>
    </div>
  )
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const mid = Math.ceil(testimonials.length / 2)
  const row1 = testimonials.slice(0, mid)
  const row2 = testimonials.slice(mid)

  return (
    <section id="testimonios" className="py-20 overflow-hidden">
      <div className="container mx-auto px-4 mb-12">
        <div className="text-center space-y-3">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
            Testimonios
          </span>
          <h2 className="text-4xl md:text-5xl font-bold">
            Lo que dicen nuestros{" "}
            <span className="text-primary">Clientes</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Reviews reales de Google Maps de clientes que confiaron en nuestro
            servicio.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <MarqueeRow testimonials={row1} direction="left" />
        {row2.length > 0 && (
          <MarqueeRow testimonials={row2} direction="right" />
        )}
      </div>
    </section>
  )
}
