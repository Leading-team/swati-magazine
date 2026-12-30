import HTMLFlipBook from "react-pageflip"
import { Document, Page, pdfjs } from "react-pdf"
import type { PDFPageProxy } from "pdfjs-dist"
import PdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker"
import { forwardRef, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"

pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker()

type PdfViewerProps = {
  file: string
  title: string
  isEnglish: boolean
}

export default function PdfViewer({
  file,
  title,
  isEnglish,
}: PdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const bookRef = useRef<{ pageFlip: () => { flipNext: () => void; flipPrev: () => void } } | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const [pageCount, setPageCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageAspectRatio, setPageAspectRatio] = useState(1.414)
  const [zoom, setZoom] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches
      ? 1.25
      : 1,
  )
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [renderedPageKey, setRenderedPageKey] = useState("")

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 640px)")
    const updateDefaultZoom = () => setZoom(desktopQuery.matches ? 1.25 : 1)

    updateDefaultZoom()
    desktopQuery.addEventListener("change", updateDefaultZoom)
    return () => desktopQuery.removeEventListener("change", updateDefaultZoom)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateDimensions = () => {
      setContainerWidth(container.clientWidth)
    }
    updateDimensions()
    window.addEventListener("resize", updateDimensions)
    if (typeof ResizeObserver === "undefined") {
      return () => window.removeEventListener("resize", updateDimensions)
    }

    const observer = new ResizeObserver(updateDimensions)
    observer.observe(container)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", updateDimensions)
    }
  }, [])

  const isMobile = containerWidth > 0 && containerWidth < 640
  const basePageWidth = containerWidth > 0
    ? Math.max(
        1,
        Math.floor(
          Math.min(
            960,
            containerWidth - (isMobile ? 24 : 48),
          ),
        ),
      )
    : 0
  const pageWidth = Math.round(basePageWidth * zoom)
  const pageHeight = Math.round(pageWidth * pageAspectRatio)
  const renderKey = `${file}-${pageWidth}-${pageHeight}`
  const isFirstPageRendered = renderedPageKey === renderKey
  const progress = isFirstPageRendered ? 100 : Math.min(95, loadingProgress)
  const renderingLabel = isEnglish ? "Preparing first page…" : "మొదటి పేజీ సిద్ధమవుతోంది…"
  const stageStyle = isMobile ? undefined : { minHeight: "clamp(500px, 86vh, 1000px)" }
  const isMobileZoomedOut = isMobile && zoom < 1
  const allowPageFlipGestures = !isMobileZoomedOut

  function handleLoadError(error: Error) {
    setErrorMessage(error.message)
    setHasError(true)
  }

  function handlePageLoad(page: PDFPageProxy) {
    const viewport = page.getViewport({ scale: 1 })
    setPageAspectRatio(viewport.height / viewport.width)
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={title}
      className="w-full"
    >
      {hasError ? (
        <p role="alert" className="py-6 text-center text-sm text-red-700">
          {isEnglish ? "The PDF could not be displayed." : "PDFను చూపించలేకపోయాము."}
          {errorMessage && (
            <span className="mt-1 block text-xs text-stone-600">{errorMessage}</span>
          )}
        </p>
      ) : (
        <Document
          key={file}
          file={file}
          onLoadProgress={({ loaded, total }) => {
            if (total > 0) {
              setLoadingProgress(Math.min(95, Math.floor((loaded / total) * 95)))
            }
          }}
          onLoadSuccess={({ numPages }) => {
            setPageCount(numPages)
            setLoadingProgress(95)
          }}
          onLoadError={handleLoadError}
          onSourceError={handleLoadError}
          loading={
            <div
              className="flex w-full items-center justify-center overflow-hidden p-3"
              style={stageStyle}
            >
              <div
                role="status"
                aria-label={renderingLabel}
                className="relative flex shrink-0 flex-col overflow-hidden rounded-md border border-stone-200 bg-white p-6 shadow-lg sm:p-8"
                style={{ width: Math.min(pageWidth || 360, 960), height: Math.min(pageHeight || 509, 1000) }}
              >
                <div className="mb-6 h-1 w-12 rounded-full bg-brand-crimson/70" />
                <div className="mb-3 h-3 w-3/4 rounded-sm bg-stone-200 animate-pulse" />
                <div className="mb-2 h-2 w-full rounded-sm bg-stone-100" />
                <div className="mb-5 h-2 w-5/6 rounded-sm bg-stone-100" />
                <div className="mb-5 flex-1 rounded-sm bg-stone-100 animate-pulse" />
                <div className="mb-2 h-2 w-full rounded-sm bg-stone-100" />
                <div className="h-2 w-2/3 rounded-sm bg-stone-100" />
                <div className="absolute inset-x-0 bottom-0 bg-white/95 px-6 pb-5 pt-4 sm:px-8">
                  <div className="mb-2 flex items-center justify-between gap-3 text-xs font-semibold text-stone-700">
                    <span>{renderingLabel}</span>
                    <span className="tabular-nums">{Math.min(95, loadingProgress)}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={renderingLabel}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.min(95, loadingProgress)}
                    className="h-2 overflow-hidden rounded-full bg-stone-200"
                  >
                    <div
                      className="h-full rounded-full bg-brand-crimson transition-[width] duration-300"
                      style={{ width: `${Math.min(95, loadingProgress)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          }
        >
          {pageCount > 0 && pageWidth > 0 ? (
            <>
              <div
                className="w-full overflow-x-auto overscroll-x-contain"
                style={stageStyle}
              >
                <div
                  className={`flex min-w-full w-max items-center p-3 ${
                    isMobile ? "justify-start" : "justify-center"
                  }`}
                  style={stageStyle}
                >
                  <div
                    className="relative isolate shrink-0 overflow-hidden rounded-md bg-white shadow-lg ring-1 ring-stone-300"
                    style={{
                      width: pageWidth,
                      height: pageHeight,
                    }}
                  >
                    <div
                      className="relative overflow-hidden bg-white"
                      style={{ width: pageWidth, height: pageHeight }}
                    >
                      {!isFirstPageRendered && (
                        <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/95 px-6">
                          <div role="status" aria-label={renderingLabel} className="w-full max-w-md">
                            <div className="mb-2 flex items-center justify-between gap-3 text-xs font-semibold text-stone-700">
                              <span>{renderingLabel}</span>
                              <span className="tabular-nums">{progress}%</span>
                            </div>
                            <div
                              role="progressbar"
                              aria-label={renderingLabel}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={progress}
                              className="h-2.5 overflow-hidden rounded-full bg-stone-200"
                            >
                              <div
                                className="h-full rounded-full bg-brand-crimson transition-[width] duration-300"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      <HTMLFlipBook
                        key={`${file}-${pageWidth}-${pageHeight}`}
                        ref={bookRef}
                        className="flip-book"
                        style={{
                          touchAction: isMobileZoomedOut
                            ? "pan-x pan-y"
                            : "pan-y pinch-zoom",
                        }}
                        width={pageWidth}
                        height={pageHeight}
                        size="stretch"
                        minWidth={pageWidth}
                        maxWidth={pageWidth}
                        minHeight={pageHeight}
                        maxHeight={pageHeight}
                        startPage={currentPage - 1}
                        drawShadow
                        flippingTime={700}
                        usePortrait
                        startZIndex={0}
                        autoSize
                        maxShadowOpacity={0.45}
                        showCover={false}
                        mobileScrollSupport={allowPageFlipGestures}
                        swipeDistance={25}
                        clickEventForward
                        useMouseEvents={allowPageFlipGestures}
                        showPageCorners={false}
                        disableFlipByClick={!allowPageFlipGestures}
                        onFlip={(event) => setCurrentPage(event.data + 1)}
                      >
                        {Array.from({ length: pageCount }, (_, index) => (
                          <PdfPage
                            key={`${file}-${index + 1}`}
                            pageNumber={index + 1}
                            width={pageWidth}
                            onLoadSuccess={index === 0 ? handlePageLoad : undefined}
                            onRenderSuccess={index === 0 ? () => setRenderedPageKey(renderKey) : undefined}
                          />
                        ))}
                      </HTMLFlipBook>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md border border-stone-200 bg-white px-3 py-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setZoom((value) => Math.max(0.75, Number((value - 0.25).toFixed(2))))}
                      disabled={zoom <= 0.75}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-stone-300 text-stone-700 transition-colors hover:border-brand-crimson hover:text-brand-crimson disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson"
                      aria-label={isEnglish ? "Zoom out" : "జూమ్ తగ్గించు"}
                    >
                      <Minus aria-hidden="true" className="h-4 w-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-semibold tabular-nums text-stone-700">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((value) => Math.min(2, Number((value + 0.25).toFixed(2))))}
                      disabled={zoom >= 2}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-stone-300 text-stone-700 transition-colors hover:border-brand-crimson hover:text-brand-crimson disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson"
                      aria-label={isEnglish ? "Zoom in" : "జూమ్ పెంచు"}
                    >
                      <Plus aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => bookRef.current?.pageFlip().flipPrev()}
                      disabled={currentPage <= 1}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 transition-colors hover:border-brand-crimson hover:text-brand-crimson disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson"
                      aria-label={isEnglish ? "Previous page" : "మునుపటి పేజీ"}
                    >
                      <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                    </button>
                    <span className="min-w-0 whitespace-nowrap text-center text-sm font-semibold text-stone-700">
                      {currentPage} / {pageCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => bookRef.current?.pageFlip().flipNext()}
                      disabled={currentPage >= pageCount}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 transition-colors hover:border-brand-crimson hover:text-brand-crimson disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson"
                      aria-label={isEnglish ? "Next page" : "తదుపరి పేజీ"}
                    >
                      <ChevronRight aria-hidden="true" className="h-5 w-5" />
                    </button>
                  </div>
              </div>
            </>
          ) : null}
        </Document>
      )}
      <span className="sr-only">{title}</span>
    </div>
  )
}

type PdfPageProps = {
  pageNumber: number
  width: number
  onLoadSuccess?: (page: PDFPageProxy) => void
  onRenderSuccess?: () => void
}

const PdfPage = forwardRef<HTMLDivElement, PdfPageProps>(function PdfPage(
  { pageNumber, width, onLoadSuccess, onRenderSuccess },
  ref,
) {
  return (
    <div
      ref={ref}
      className="h-full w-full overflow-hidden bg-white"
    >
      <div className="flex h-full w-full items-start justify-center">
        <Page
          pageNumber={pageNumber}
          width={width}
          onLoadSuccess={onLoadSuccess}
          onRenderSuccess={onRenderSuccess}
          canvasBackground="#ffffff"
          className="overflow-hidden"
        />
      </div>
    </div>
  )
})
