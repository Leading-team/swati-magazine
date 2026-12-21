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
  const [pageCount, setPageCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageAspectRatio, setPageAspectRatio] = useState(1.414)
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateWidth = () => setContainerWidth(container.clientWidth)
    updateWidth()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth)
      return () => window.removeEventListener("resize", updateWidth)
    }

    const observer = new ResizeObserver(updateWidth)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  const isMobile = containerWidth > 0 && containerWidth < 640
  const pageWidth = containerWidth > 0
    ? Math.max(
        1,
        Math.floor(
          Math.min(
            600,
            (containerWidth - (isMobile ? 16 : 112)) / (isMobile ? 1 : 2),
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
          onLoadSuccess={({ numPages }) => setPageCount(numPages)}
          onLoadError={handleLoadError}
          onSourceError={handleLoadError}
          loading={
            <p role="status" className="flex items-center justify-center py-6 text-sm text-stone-600">
              {isEnglish ? "Loading PDF…" : "PDF లోడ్ అవుతోంది…"}
            </p>
          }
        >
          {pageCount > 0 && pageWidth > 0 ? (
            <>
              <div className={`flex justify-center gap-3 ${isMobile ? "flex-col items-center" : "flex-row items-end"}`}>
                <div
                  className="relative isolate shrink-0 overflow-hidden"
                  style={{
                    width: pageWidth * (isMobile ? 1 : 2),
                    height: pageHeight,
                  }}
                >
                  <HTMLFlipBook
                    key={`${file}-${pageWidth}`}
                    ref={bookRef}
                    className="flip-book"
                    style={{}}
                    width={pageWidth}
                    height={pageHeight}
                    size="stretch"
                    minWidth={240}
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
          ) : (
            <p role="status" className="flex items-center justify-center py-6 text-sm text-stone-600">
              {isEnglish ? "Preparing pages…" : "పేజీలు సిద్ధమవుతున్నాయి…"}
            </p>
          )}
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
}

const PdfPage = forwardRef<HTMLDivElement, PdfPageProps>(function PdfPage(
  { pageNumber, width, onLoadSuccess },
  ref,
) {
  return (
    <div
      ref={ref}
      className="flex h-full items-center justify-center overflow-hidden bg-white"
    >
      <Page
        pageNumber={pageNumber}
        width={width}
        onLoadSuccess={onLoadSuccess}
        canvasBackground="#ffffff"
        className="overflow-hidden"
      />
    </div>
  )
})
