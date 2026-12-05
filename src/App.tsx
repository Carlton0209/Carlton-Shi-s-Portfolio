import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { DragCursorEffect } from './components/DragCursorEffect'
import { LuxuryLanding } from './components/LuxuryLanding'
import { AiProductResumePage, ResumePage } from './pages/Resume'
import { AigcExhibitionPage, WorksPage } from './pages/Works'
import AiProductDesignPage from './pages/AiProductDesign'
import ProductDesignPage from './pages/ProductDesign'
import NotFound from './pages/NotFound'

const OffHoursCaseStudy = lazy(() => import('./pages/OffHoursCaseStudy'))
const DaymarkEmailCaseStudy = lazy(() => import('./pages/DaymarkEmailCaseStudy'))
const VeliseCaseStudy = lazy(() => import('./pages/VeliseCaseStudy'))
const CgiProductCaseStudy = lazy(() => import('./pages/CgiProductCaseStudy'))
const TrueFormCaseStudy = lazy(() => import('./pages/TrueFormCaseStudy'))

const AiVisualDesignPage = lazy(() => import('./pages/AiVisualDesign'))
const ExhibitionPage = lazy(() => import('./pages/VisualExhibition'))

export default function App() {
  return (
    <>
      <DragCursorEffect />
      <Routes>
        <Route path="/" element={<LuxuryLanding />} />
        <Route path="/works" element={<WorksPage />} />
        <Route path="/works/aigc" element={<AigcExhibitionPage />} />
        <Route path="/works/ai-product" element={<AiProductDesignPage />} />
        <Route path="/works/product-design" element={<ProductDesignPage />} />
        <Route
          path="/works/ai-visual-design"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#f8f7f3] text-[#20201e]" role="status">Loading AI Visual Design…</main>}>
              <AiVisualDesignPage />
            </Suspense>
          }
        />
        <Route
          path="/works/ai-visual-design/:slug"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#f8f7f3] text-[#20201e]" role="status">Loading exhibition…</main>}>
              <ExhibitionPage />
            </Suspense>
          }
        />
        <Route
          path="/works/still-beverage"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#eeece6] text-[#242822]" role="status">Loading STILL…</main>}>
              <CgiProductCaseStudy studyId="still" />
            </Suspense>
          }
        />
        <Route
          path="/works/form-light"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#eeece6] text-[#242822]" role="status">Loading FORM / LIGHT…</main>}>
              <CgiProductCaseStudy studyId="form-light" />
            </Suspense>
          }
        />
        <Route
          path="/works/true-form"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#0d0e10] text-[#ecebe7]" role="status">Loading TRUE FORM…</main>}>
              <TrueFormCaseStudy />
            </Suspense>
          }
        />
        <Route
          path="/works/off-hours"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#f1eee5] text-[#142d26]" role="status">Loading OFF HOURS…</main>}>
              <OffHoursCaseStudy />
            </Suspense>
          }
        />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/resume/ai-product" element={<AiProductResumePage />} />
        <Route
          path="/works/daymark-email"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#f5f0e7] text-[#1f2a44]" role="status">Loading DAYMARK…</main>}>
              <DaymarkEmailCaseStudy />
            </Suspense>
          }
        />
        <Route
          path="/works/velise"
          element={
            <Suspense fallback={<main className="grid min-h-dvh place-items-center bg-[#f3eee6] text-[#231419]" role="status">Loading VELISE…</main>}>
              <VeliseCaseStudy />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
