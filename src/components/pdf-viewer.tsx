import { Document, Page, pdfjs } from "react-pdf"
import PdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?worker"
import { useEffect, useRef, useState } from "react"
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
  const [pageWidth, setPageWidth] = useState(0)
  const [pageCount, setPageCount] = useState(0)
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  function handleLoadError(error: Error) {
    setErrorMessage(error.message)
    setHasError(true)
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (typeof ResizeObserver === "undefined") {
      setPageWidth(container.clientWidth)
      return
    }

    const observer = new ResizeObserver(([entry]) => {
      setPageWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={title}
      className="mt-1 min-h-[75vh] rounded-lg border border-stone-200 bg-[#fffdf8] p-2 sm:p-3"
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
          file={file}
          onLoadSuccess={({ numPages }) => setPageCount(numPages)}
          onLoadError={handleLoadError}
          onSourceError={handleLoadError}
          loading={
            <p role="status" className="py-6 text-center text-sm text-stone-600">
              {isEnglish ? "Loading PDF…" : "PDF లోడ్ అవుతోంది…"}
            </p>
          }
          className="flex flex-col items-center gap-3"
        >
          {pageWidth > 0 &&
            Array.from({ length: pageCount }, (_, index) => (
              <Page
                key={`${file}-${index + 1}`}
                pageNumber={index + 1}
                width={pageWidth}
                canvasBackground="#ffffff"
                className="overflow-hidden rounded-sm shadow-sm"
              />
            ))}
        </Document>
      )}
      <span className="sr-only">{title}</span>
    </div>
  )
}
