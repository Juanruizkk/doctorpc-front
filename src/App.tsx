import { Routes, Route } from "react-router-dom"
import Header from "../src/components/layout/Header"
import Footer from "../src/components/layout/Footer"
import HomePage from "../src/pages/HomePage"
import reviewsData from "@/data/reviews.json"

export default function App() {
  const whatsappNumber = "5493815395778"
  const whatsappLink = (message: string) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`

  return (
    <div className="min-h-screen bg-background">
      <Header whatsappLink={whatsappLink} />
      <Routes>
        <Route path="/" element={<HomePage whatsappLink={whatsappLink} testimonials={reviewsData} />} />
      </Routes>
      <Footer />
    </div>
  )
}
