import puppeteer from "puppeteer"
import fs from "fs"
import path from "path"
import https from "https"
import http from "http"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// URL de búsqueda de Google Maps del negocio
const MAPS_SEARCH_URL =
  "https://share.google/hYJqlDBs3tlvJ5W8x"

interface Review {
  name: string
  comment: string
  rating: number
  photo: string
  date: string
}

async function downloadImage(url: string, filepath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http
    client.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        const redirectUrl = res.headers.location
        if (redirectUrl) {
          downloadImage(redirectUrl, filepath).then(resolve).catch(reject)
          return
        }
      }
      const fileStream = fs.createWriteStream(filepath)
      res.pipe(fileStream)
      fileStream.on("finish", () => {
        fileStream.close()
        resolve()
      })
      fileStream.on("error", reject)
    }).on("error", reject)
  })
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
}

async function scrapeReviews(): Promise<void> {
  console.log("Abriendo navegador...")
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--lang=es"],
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 900 })

  // Setear idioma español
  await page.setExtraHTTPHeaders({ "Accept-Language": "es-AR,es;q=0.9" })

  console.log("Navegando a la búsqueda de Google...")
  await page.goto(MAPS_SEARCH_URL, { waitUntil: "networkidle2", timeout: 60000 })

  // Aceptar cookies si aparece el dialog
  try {
    const acceptBtn = await page.waitForSelector(
      'button[aria-label*="Aceptar"], button[aria-label*="Accept"], form[action*="consent"] button',
      { timeout: 5000 }
    )
    if (acceptBtn) {
      await acceptBtn.click()
      await page.waitForNetworkIdle({ timeout: 5000 })
    }
  } catch {
    // No apareció dialog de cookies
  }

  // Buscar "Ver todas las opiniones en Google" en el panel derecho
  console.log("Buscando link 'Ver todas las opiniones en Google'...")
  let clickedReviewsLink = false
  try {
    // Esperar a que cargue el panel lateral
    await new Promise((r) => setTimeout(r, 3000))

    // Primero: buscar el link por texto y obtener su índice para hacer click con Puppeteer
    const linkIndex = await page.evaluate(() => {
      const links = document.querySelectorAll('a')
      for (let i = 0; i < links.length; i++) {
        const text = links[i].textContent?.trim() ?? ""
        if (
          text.includes("Ver todas las opiniones") ||
          text.includes("opiniones en Google") ||
          text.includes("Google reviews") ||
          text.includes("Ver todas")
        ) {
          return i
        }
      }
      return -1
    })

    if (linkIndex >= 0) {
      console.log(`Encontrado link en índice ${linkIndex}, haciendo click con Puppeteer...`)
      const links = await page.$$('a')
      await links[linkIndex].click()
      clickedReviewsLink = true
      console.log("Click realizado! Esperando overlay de reviews...")

      // Esperar a que aparezca el overlay con reviews
      try {
        await page.waitForSelector('div.bwb7ce, div[jsname="ShBeI"], div.review-dialog-list', {
          timeout: 10000,
        })
        console.log("Overlay de reviews detectado!")
      } catch {
        console.log("El overlay no apareció con el primer click, reintentando...")
        // Reintentar: a veces Google necesita un segundo click
        await links[linkIndex].click()
        await new Promise((r) => setTimeout(r, 5000))
      }
    } else {
      console.log("No se encontró el link por texto, buscando por selector...")
      const selectors = [
        'a[href*="lrd/"]',
        'a[data-async-trigger="reviewDialog"]',
      ]
      for (const sel of selectors) {
        const el = await page.$(sel)
        if (el) {
          await el.click()
          clickedReviewsLink = true
          console.log(`Click en link con selector: ${sel}`)
          try {
            await page.waitForSelector('div.bwb7ce', { timeout: 10000 })
            console.log("Overlay de reviews detectado!")
          } catch {
            await new Promise((r) => setTimeout(r, 5000))
          }
          break
        }
      }
    }
  } catch (err) {
    console.log("Error buscando link de opiniones:", err)
  }

  if (!clickedReviewsLink) {
    console.log("No se encontró el link de opiniones.")
  }

  // Esperar a que el overlay de reviews cargue
  console.log("Esperando a que carguen las reviews...")
  await new Promise((r) => setTimeout(r, 3000))

  // Scroll dentro del overlay de reviews para cargar más
  console.log("Scrolleando para cargar más reviews...")
  const scrollable = await page.$('div.review-dialog-list, div[jsname="ShBeI"]')
    ?? await page.$('div.bwb7ce')

  if (scrollable) {
    const scrollContainer = await scrollable.evaluateHandle((el) => {
      // Buscar el contenedor scrollable padre
      let parent = el.parentElement
      while (parent) {
        if (parent.scrollHeight > parent.clientHeight) return parent
        parent = parent.parentElement
      }
      return el.parentElement
    })

    if (scrollContainer) {
      let prevHeight = 0
      for (let i = 0; i < 20; i++) {
        const currentHeight = await page.evaluate(
          (el) => {
            if (!el) return 0
            el.scrollTop = el.scrollHeight
            return el.scrollHeight
          },
          scrollContainer
        )
        await new Promise((r) => setTimeout(r, 1500))
        if (currentHeight === prevHeight) break
        prevHeight = currentHeight
      }
    }
  }

  // Expandir textos truncados ("Más")
  const moreButtons = await page.$$('a.MtCSLb')
  console.log(`Encontrados ${moreButtons.length} botones "Más" para expandir`)
  for (const btn of moreButtons) {
    try { await btn.click() } catch { /* ignore */ }
  }
  await new Promise((r) => setTimeout(r, 1000))

  // Extraer reviews del overlay de Google Search
  console.log("Extrayendo reviews...")
  let reviews: Review[] = await page.evaluate(() => {
    const reviewElements = document.querySelectorAll('div.bwb7ce')
    const results: Review[] = []

    reviewElements.forEach((el) => {
      // Nombre del reviewer
      const nameEl = el.querySelector('div.Vpc5Fe')
      const name = nameEl?.textContent?.trim() ?? ""

      // Rating: aria-label="Calificación: 5.0 de 5"
      const starsEl = el.querySelector('div.dHX2k[role="img"]')
      const starsLabel = starsEl?.getAttribute("aria-label") ?? ""
      const ratingMatch = starsLabel.match(/([\d.]+)\s*de\s*5/)
      const rating = ratingMatch ? Math.round(parseFloat(ratingMatch[1])) : 5

      // Comentario
      const commentEl = el.querySelector('div.OA1nbd')
      const comment = commentEl?.textContent?.trim() ?? ""

      // Foto de perfil (background-image en div.wSokxc)
      const photoDiv = el.querySelector('div.wSokxc')
      let photo = ""
      if (photoDiv) {
        const style = photoDiv.getAttribute("style") ?? ""
        const urlMatch = style.match(/url\(["']?(.*?)["']?\)/)
        if (urlMatch) photo = urlMatch[1]
      }
      // Fallback: img tag
      if (!photo) {
        const photoImg = el.querySelector('img.YQ4gaf')
        photo = photoImg?.getAttribute("src") ?? ""
      }

      // Fecha
      const dateEl = el.querySelector('span.y3Ibjb')
      const date = dateEl?.textContent?.trim() ?? ""

      if (name && comment) {
        results.push({ name, comment, rating, photo, date })
      }
    })

    return results
  })

  // Último intento: si no encontró reviews, hacer screenshot para debug
  if (reviews.length === 0) {
    const screenshotPath = path.resolve(__dirname, "../debug-screenshot.png")
    await page.screenshot({ path: screenshotPath, fullPage: true })
    console.log(`Screenshot de debug guardado en: ${screenshotPath}`)

    // Dump del HTML para debug
    const html = await page.content()
    const htmlPath = path.resolve(__dirname, "../debug-page.html")
    fs.writeFileSync(htmlPath, html, "utf-8")
    console.log(`HTML de debug guardado en: ${htmlPath}`)
  }

  await browser.close()

  if (reviews.length === 0) {
    console.error("No se encontraron reviews. Puede que la estructura de Google Maps haya cambiado.")
    console.log("Tip: corré el script con headless: false para ver qué pasa en el navegador.")
    process.exit(1)
  }

  console.log(`Se encontraron ${reviews.length} reviews.`)

  // Descargar fotos de perfil
  const reviewsDir = path.resolve(__dirname, "../src/assets/reviews")
  if (!fs.existsSync(reviewsDir)) {
    fs.mkdirSync(reviewsDir, { recursive: true })
  }

  const finalReviews: Review[] = []

  for (const review of reviews) {
    const filename = `${sanitizeFilename(review.name)}.jpg`
    const filepath = path.join(reviewsDir, filename)

    if (review.photo && review.photo.startsWith("http")) {
      try {
        await downloadImage(review.photo, filepath)
        console.log(`  Foto descargada: ${filename}`)
      } catch (err) {
        console.warn(`  No se pudo descargar foto de ${review.name}:`, err)
      }
    }

    finalReviews.push({
      name: review.name,
      comment: review.comment,
      rating: review.rating,
      photo: filename,
      date: review.date,
    })
  }

  // Guardar JSON
  const dataDir = path.resolve(__dirname, "../src/data")
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  const outputPath = path.join(dataDir, "reviews.json")
  fs.writeFileSync(outputPath, JSON.stringify(finalReviews, null, 2), "utf-8")
  console.log(`\nReviews guardadas en ${outputPath}`)
  console.log(`Fotos guardadas en ${reviewsDir}/`)
}

scrapeReviews().catch((err) => {
  console.error("Error:", err)
  process.exit(1)
})
