import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import PortfolioWorks from './PortfolioWorks.jsx'
import PdfViewer from './PdfViewer.jsx'
import './Works.css'
import './Viewer.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/works" element={<PortfolioWorks />} />
        <Route path="/viewer/:id" element={<PdfViewer />} />
      </Routes>
    </HashRouter>
  </StrictMode>,
)
