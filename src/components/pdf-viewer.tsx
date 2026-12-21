import HTMLFlipBook from "react-pageflip"
import { Document, Page, pdfjs } from "react-pdf"
import type { PDFPageProxy } from "pdfjs-dist"
import PdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker"
import { forwardRef, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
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
  const [availableHeight, setAvailableHeight] = useState(0)
  const [pageCount, setPageCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageAspectRatio, setPageAspectRatio] = useState(1.414)
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [loadProgress, setLoadProgress] = useState(0)
  const [renderedPageKey, setRenderedPageKey] = useState("")

  useEffect(() => {
    setLoadProgress(0)
  }, [file])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateDimensions = () => {
      setContainerWidth(container.clientWidth)
      setAvailableHeight(
        Math.max(0, window.innerHeight - container.getBoundingClientRect().top - 16),
      )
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
  const pageWidth = containerWidth > 0
    ? Math.max(
        1,
        Math.floor(
          Math.min(
            600,
            containerWidth - (isMobile ? 16 : 112),
            availableHeight > 0 ? availableHeight / pageAspectRatio : 600,
          ),
        ),
      )
    : 0
  const pageHeight = Math.round(pageWidth * pageAspectRatio)

  function handleLoadError(error: Error) {
    setErrorMessage(error.message)
    setHasError(true)
  }

  function handlePageLoad(page: PDFPageProxy) {
    const viewport = page.getViewport({ scale: 1 })
    setPageAspectRatio(viewport.height / viewport.width)
  }

  function handleLoadProgress({ loaded, total }: { loaded: number; total: number }) {
    if (total <= 0) {
      setLoadProgress(0)
      return
    }
    setLoadProgress(Math.min(95, Math.round((loaded / total) * 95)))
  }

  const progressLabel = isEnglish ? "Loading PDF" : "PDF లోడ్ అవుతోంది"
  const renderingLabel = isEnglish ? "Rendering pages…" : "పేజీలు సిద్ధమవుతున్నాయి…"
  const renderKey = `${file}-${pageWidth}`
  const isFirstPageRendered = renderedPageKey === renderKey

  function renderProgressBar(isRendering: boolean) {
    const label = isRendering ? renderingLabel : progressLabel

    return (
      <div role="status" aria-label={label} className="mx-auto max-w-md py-8">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-stone-700">
          <span>{label}</span>
          {!isRendering && <span>{loadProgress}%</span>}
        </div>
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          {...(!isRendering ? { "aria-valuenow": loadProgress } : {})}
          className="h-2.5 overflow-hidden rounded-full bg-stone-200"
        >
          <div
            className={`h-full rounded-full bg-brand-crimson ${
              isRendering
                ? "w-2/5 animate-pulse"
                : "transition-[width] duration-200"
            }`}
            style={isRendering ? undefined : { width: `${loadProgress}%` }}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={title}
      className="w-full"
    >
      {!hasError && !isFirstPageRendered && (pageCount === 0 || pageWidth === 0) && (
        <div
          className="mx-auto flex items-center justify-center"
          style={{
            width: pageWidth > 0 ? pageWidth : "100%",
            height: pageWidth > 0 ? pageHeight : undefined,
            minHeight: pageWidth > 0 ? undefined : 96,
          }}
        >
          {renderProgressBar(false)}
        </div>
      )}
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
          onLoadProgress={handleLoadProgress}
          onLoadSuccess={({ numPages }) => {
            setLoadProgress(95)
            setPageCount(numPages)
          }}
          onLoadError={handleLoadError}
          onSourceError={handleLoadError}
          loading={null}
        >
          {pageCount > 0 && pageWidth > 0 ? (
            <>
              <div className={`flex justify-center gap-3 ${isMobile ? "flex-col items-center" : "flex-row items-end"}`}>
                <div
                  className="relative isolate shrink-0 overflow-hidden"
                  style={{
                    width: pageWidth,
                    height: pageHeight,
                  }}
                >
                  {!isFirstPageRendered && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/95 px-6">
                      {renderProgressBar(pageCount > 0)}
                    </div>
                  )}
                  <HTMLFlipBook
                    key={`${file}-${pageWidth}`}
                    ref={bookRef}
                    className="flip-book"
                    style={{}}
                    width={pageWidth}
                    height={pageHeight}
                    size="stretch"
                    minWidth={pageWidth}
                    maxWidth={600}
                    minHeight={Math.min(320, pageHeight)}
                    maxHeight={Math.max(792, pageHeight)}
                    startPage={currentPage - 1}
                    drawShadow
                    flippingTime={700}
                    usePortrait
                    startZIndex={0}
                    autoSize
                    maxShadowOpacity={0.45}
                    showCover={false}
                    mobileScrollSupport={false}
                    swipeDistance={25}
                    clickEventForward
                    useMouseEvents
                    showPageCorners={false}
                    disableFlipByClick={false}
                    onFlip={(event) => setCurrentPage(event.data + 1)}
                  >
                    {Array.from({ length: pageCount }, (_, index) => (
                      <PdfPage
                        key={`${file}-${index + 1}`}
                        pageNumber={index + 1}
                        width={pageWidth}
                        onLoadSuccess={index === 0 ? handlePageLoad : undefined}
                        onRenderSuccess={index === 0 ? () => {
                          setLoadProgress(100)
                          setRenderedPageKey(renderKey)
                        } : undefined}
                      />
                    ))}
                  </HTMLFlipBook>
                </div>
                <div className={isMobile ? "mt-3 flex items-center gap-4" : "grid w-[76px] shrink-0 grid-cols-2 justify-items-center gap-x-1 gap-y-2"}>
                  <button
                    type="button"
                    onClick={() => bookRef.current?.pageFlip().flipPrev()}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 transition-colors hover:border-brand-crimson hover:text-brand-crimson focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson ${isMobile ? "" : "col-start-1 row-start-2"}`}
                    aria-label={isEnglish ? "Previous page" : "మునుపటి పేజీ"}
                  >
                    <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                  </button>
                  <span className={`min-w-0 whitespace-nowrap text-center text-sm font-semibold text-stone-700 ${isMobile ? "" : "col-span-2 row-start-1"}`}>
                    {currentPage} / {pageCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => bookRef.current?.pageFlip().flipNext()}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 transition-colors hover:border-brand-crimson hover:text-brand-crimson focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson ${isMobile ? "" : "col-start-2 row-start-2"}`}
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
      <div className="flex h-full w-full items-center justify-center">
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
