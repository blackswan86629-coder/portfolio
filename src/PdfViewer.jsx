import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import { worksData } from './PortfolioWorks'

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`

const WATERMARK_TEXT = '王超的作品集'
const DPR = 1.5

function drawWatermark(ctx, w, h) {
  ctx.save()
  ctx.globalAlpha = 0.18
  ctx.fillStyle = '#666666'
  ctx.font = 'bold 52px "Noto Sans SC", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.translate(w / 2, h / 2)
  ctx.rotate(-30 * Math.PI / 180)
  ctx.translate(-w / 2, -h / 2)
  for (let y = -h; y < h * 2; y += 220) {
    for (let x = -w; x < w * 2; x += 320) {
      ctx.fillText(WATERMARK_TEXT, x, y)
    }
  }
  ctx.restore()
}

function PdfPage({ page, totalPages, scale }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    const canvas = canvasRef.current
    if (!canvas) return

    const viewport = page.getViewport({ scale })
    canvas.width = viewport.width * DPR
    canvas.height = viewport.height * DPR
    canvas.style.width = `${viewport.width}px`
    canvas.style.height = `${viewport.height}px`

    const ctx = canvas.getContext('2d')
    ctx.scale(DPR, DPR)

    async function render() {
      await page.render({ canvasContext: ctx, viewport }).promise
    }
    render()

    return () => { cancelled = true }
  }, [page, scale])

  return (
    <div className="pdf-page-wrapper">
      <canvas ref={canvasRef} className="pdf-page-canvas" />
      <div className="pdf-page-number">{page.pageNumber} / {totalPages}</div>
    </div>
  )
}

export default function PdfViewer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const work = worksData.find(w => w.id === Number(id))
  const [pdfDoc, setPdfDoc] = useState(null)
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)
  const [scale, setScale] = useState(1.2)

  useEffect(() => {
    window.scrollTo(0, 0)
    const handler = (e) => e.preventDefault()
    document.addEventListener('contextmenu', handler)
    return () => document.removeEventListener('contextmenu', handler)
  }, [])

  useEffect(() => {
    if (!work) return
    let cancelled = false
    setLoading(true)
    setPages([])

    const pdfUrl = `${work.file}?t=${Date.now()}`
    pdfjsLib.getDocument({ url: pdfUrl }).promise.then(async (pdf) => {
      if (cancelled) return
      setPdfDoc(pdf)
      const allPages = []
      for (let i = 1; i <= pdf.numPages; i++) {
        const p = await pdf.getPage(i)
        if (cancelled) return
        allPages.push(p)
      }
      if (!cancelled) {
        setPages(allPages)
        setLoading(false)
      }
    }).catch((err) => {
      if (!cancelled) {
        console.error('PDF load error:', err)
        setLoading(false)
      }
    })

    return () => { cancelled = true }
  }, [work, scale])

  useEffect(() => {
    const handleScroll = () => {
      const wrappers = document.querySelectorAll('.pdf-page-wrapper')
      const y = window.scrollY + window.innerHeight / 3
      for (let i = wrappers.length - 1; i >= 0; i--) {
        if (wrappers[i].offsetTop <= y) { setCurrentPage(i + 1); break }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [loading])

  if (!work) {
    return (
      <div className="viewer-page">
        <div className="pdf-error-wrap">
          <h2>作品未找到</h2>
          <button onClick={() => navigate('/works')}>返回作品集</button>
        </div>
      </div>
    )
  }

  return (
    <div className="viewer-page">
      <div className="viewer-topbar">
        <button className="viewer-back" onClick={() => navigate('/works')}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M12 3L6 9l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>返回作品集</span>
        </button>
        <div className="viewer-title">
          <h2>{work.title}</h2>
          <span className="viewer-year">{work.year}</span>
          {pdfDoc && <span className="viewer-year">{currentPage}/{pdfDoc.numPages}</span>}
        </div>
        <div className="viewer-actions">
          <button className="viewer-action-btn" onClick={() => setScale(s => Math.max(0.6, +(s - 0.2).toFixed(1)))}>
            缩小
          </button>
          <button className="viewer-action-btn" onClick={() => setScale(s => Math.min(2.0, +(s + 0.2).toFixed(1)))}>
            放大
          </button>
        </div>
      </div>

      {loading && (
        <div className="pdf-loading">
          <div className="pdf-loading-spinner" />
          <span>正在加载PDF...</span>
        </div>
      )}

      <div className="viewer-container">
        {pages.map((page, i) => (
          <PdfPage key={`${work.id}-${scale}-${i}`} page={page} totalPages={pdfDoc?.numPages || 0} scale={scale} />
        ))}
      </div>
    </div>
  )
}
