import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import sp1Image from "../assets/SP11.webp";
import sp2Image from "../assets/SP1.webp";
import sp8Image from "../assets/SP8.webp";
import sp11Image from "../assets/SP4.jpeg";
import vijayPdf from "../assets/Vijay article.pdf?url";
import cannesPdf from "../assets/CAMMES.pdf?url";
import interviewPdf from "../assets/interview.pdf?url";
import literaturePdf from "../assets/Telugu Sahitya Vaibhavam.pdf?url";
import { useLanguage } from "../lib/language";

type SpecialArticle = {
  titleTe: string
  titleEn: string
  descriptionTe: string
  descriptionEn: string
  image: string
  pdf: string
}

const articles: SpecialArticle[] = [
  {
    titleTe: "తమిళనాడుకి నూతన నాయకత్వం",
    titleEn: "Tamil Nadu’s New Leadership",
    descriptionTe: `తమిళ సినిమాలలో భారీ డైలాగ్‌లు, భరించలేని కామెడీ, తల తోకలేని సస్పెన్స్‌ డ్రామాలు.

అటువంటి సినీ నేపథ్యం నుంచి వచ్చి, ఎన్నికల్లో గెలిచిన విజయ్‌కి ప్రభుత్వ ఏర్పాటు ముందు గవర్నర్‌ చూపించిన సస్పెన్స్‌కి, ఆయన మిత్రపక్షాలు మీడియాలో పలికిన భారీ డైలాగ్‌లు, విజయ్ పార్టీ కార్యకర్తలు సామాజిక మాధ్యమాల ద్వారా ఇమోజీలతో కామెడీ అంశం చూసి తమిళ ఓటర్లు ఎలాంటి భావోద్వేగాలకు గురయ్యారో!

తమిళనాడులో ఎటువంటి రాజకీయ సంక్షోభం తలెత్తినా, తీవ్ర భావోద్వేగాలతో తమ మీద పెట్రోల్ పోసుకుని అంటించుకుని, అర్థం పర్థం లేని ప్రాణత్యాగాలు చేసే సంప్రదాయం ఈసారి కనిపించలేదు.

ఇది స్వాగతించిన మార్పు.`,
    descriptionEn: `Tamil films are known for bombastic dialogues, unbearable comedy, and nonsensical suspense dramas.

Vijay came from that cinematic background and won the election. Before he could form the government, the Governor created suspense, his allies delivered bombastic statements to the media, and Vijay’s party workers turned social media into a comedy show with emojis. One wonders what emotions Tamil voters went through!

Whenever a political crisis arose in Tamil Nadu, people sometimes set themselves on fire in an emotional frenzy, making pointless sacrifices. That tradition was not seen this time.

This is a welcome change.`,
    image: sp1Image,
    pdf: vijayPdf,
  },
  {
    titleTe: "అంతర్జాతీయ సినీ సంబరం… కేన్స్ ఫిల్మ్ ఫెస్టివల్",
    titleEn: "A Global Celebration of Cinema… Cannes Film Festival",
    descriptionTe: `కేన్స్ ఫిల్మ్ ఫెస్టివల్ అనగానే గుర్తొచ్చే చిరునవ్వు ప్రపంచ వేదికపై సెలబ్రిటీలు. వారు ధరించిన ఆభరణాలు, యాక్సెసరీస్, వాటిని డిజైన్ చేసిన వాళ్లు అంతర్జాతీయ ఫ్యాషన్‌లో వచ్చేశారు. రెడ్ కార్పెట్‌పై నడిచిన సెలబ్రిటీలు వార్తల్లో నిలుస్తారు. వీటన్నా సినీ ప్రముఖులకు ఓ పండుగ. అసలింతకీ ఈ కేన్స్? ప్రపంచంలోని అత్యంత ప్రతిష్ఠాత్మకమైన చలన చిత్రోత్సవం ఇది.`,
    descriptionEn: `When we hear of the Cannes Film Festival, the celebrities on the world stage are what first come to mind. Their jewellery and accessories, and the designers behind them, have become part of international fashion. Celebrities who walk the red carpet make headlines. For film personalities, all this is a grand celebration. What exactly is Cannes? It is one of the world’s most prestigious film festivals.`,
    image: sp2Image,
    pdf: cannesPdf,
  },
  {
    titleTe: "WITH సూర్య AND జ్యోతిక",
    titleEn: "With Suriya and Jyothika",
    descriptionTe: `వెండితెరపైనే కాకుండా, నిజజీవితంలోనూ ఎంతోమందికి ఆదర్శంగా నిలిచిన మోస్ట్ బ్యూటిఫుల్ కపుల్ సూర్య, జ్యోతిక. వివాహబంధంలోకి అడుగుపెట్టి ఇరవై ఆరు సంవత్సరాలు పూర్తయిన సందర్భంగా ఇద్దరూ కలిసి ఇచ్చిన ఇంటర్వ్యూ విశేషాలు:`,
    descriptionEn: `Suriya and Jyothika are a beautiful couple who have inspired many, not only on screen but in real life as well. Here are highlights from the interview they gave together to mark 26 years of marriage:`,
    image: sp8Image,
    pdf: interviewPdf,
  },
  {
    titleTe: "తెలుగు సాహిత్య వైభవం!",
    titleEn: "The Glory of Telugu Literature!",
    descriptionTe: `భాషను ఉపయోగించి ప్రజల మనస్సుల్లో భావజాలపు బీజాలను నాటి, చారిత్రక సంస్కరణాలు సృష్టించవచ్చని ఫ్రెంచ్ విప్లవంలో రూసో, ఓల్టేర్ రుజువుచేశారు. ప్రతి సమాజం తన తన పుట్టు పూర్వోత్తరాల గురించి, సంస్కృతి సంప్రదాయాల గురించి, తన పూర్వ నడవడిక గురించి, తన ఆలోచనా విధానం గురించి, మరీ ముఖ్యంగా తన భాషలోని మాధుర్యాన్ని, మానసిక లక్షణాలను అది వెలిబుచ్చిన తీరు గురించి తెలుసుకోవాలంటే, తప్పనిసరిగా తన పూర్వీకులందించిన సాహిత్యాన్ని చదవాల్సిందే!`,
    descriptionEn: `Rousseau and Voltaire demonstrated during the French Revolution that ideas can be sown in people’s minds through language and that historical reforms can be brought about. To understand a society’s origins, culture and traditions, past conduct and way of thinking—and, above all, the beauty of its language and how it reflects its character—we must read the literature passed down by its ancestors.`,
    image: sp11Image,
    pdf: literaturePdf,
  },
]

const PdfViewer = lazy(() => import("../components/pdf-viewer"))

export const Route = createFileRoute("/special")({
  head: () => ({
    meta: [
      { title: "స్వాతి ప్రత్యేకం — Swathi Publications" },
      {
        name: "description",
        content: "స్వాతి ప్రత్యేక కథనాలు.",
      },
    ],
  }),
  component: SpecialPage,
})

function SpecialPage() {
  const { language } = useLanguage()
  const isEnglish = language === "en"
  const [selectedArticle, setSelectedArticle] = useState<SpecialArticle | null>(null)

  useEffect(() => {
    if (!selectedArticle) return

    const existingLink = document.querySelector<HTMLLinkElement>(
      `link[data-pdf-preload="${CSS.escape(selectedArticle.pdf)}"]`,
    )
    if (existingLink) return

    const link = document.createElement("link")
    link.rel = "preload"
    link.as = "fetch"
    link.href = selectedArticle.pdf
    link.crossOrigin = "anonymous"
    link.dataset.pdfPreload = selectedArticle.pdf
    document.head.appendChild(link)
  }, [selectedArticle])

  function prefetchPdf(pdfUrl: string) {
    if (document.querySelector(`link[data-pdf-preload="${CSS.escape(pdfUrl)}"]`)) return

    const link = document.createElement("link")
    link.rel = "prefetch"
    link.as = "fetch"
    link.href = pdfUrl
    link.crossOrigin = "anonymous"
    link.dataset.pdfPreload = pdfUrl
    document.head.appendChild(link)
  }

  return (
    <main className={`mx-auto ${selectedArticle ? "max-w-7xl" : "max-w-5xl"} px-4 ${selectedArticle ? "py-2 sm:px-6 sm:py-3" : "py-8 sm:px-6 sm:py-12"}`}>
      {selectedArticle ? (
        <section aria-label={isEnglish ? "Article PDF" : "కథనం PDF"}>
          <button
            type="button"
            onClick={() => setSelectedArticle(null)}
            className={`mb-6 inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-brand-crimson transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson ${isEnglish ? "font-serif" : "font-telugu"}`}
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            {isEnglish ? "Back to special articles" : "ప్రత్యేక కథనాలకు తిరిగి వెళ్లండి"}
          </button>
          <Suspense
            fallback={
              <div role="status" aria-label={isEnglish ? "Loading PDF" : "PDF లోడ్ అవుతోంది"} className="mx-auto max-w-md py-8">
                <div className="mb-2 text-xs font-semibold text-stone-700">
                  {isEnglish ? "Loading PDF" : "PDF లోడ్ అవుతోంది"}
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-stone-200">
                  <div className="h-full w-2/5 animate-pulse rounded-full bg-brand-crimson" />
                </div>
              </div>
            }
          >
            <PdfViewer
              key={selectedArticle.pdf}
              file={selectedArticle.pdf}
              title={isEnglish ? selectedArticle.titleEn : selectedArticle.titleTe}
              isEnglish={isEnglish}
            />
          </Suspense>
        </section>
      ) : (
        <>
      <header className="mb-8 text-center">
        <p className={`text-sm font-bold tracking-wide text-brand-crimson ${isEnglish ? "font-serif" : "font-telugu"}`}>
          {isEnglish ? "Swati Special" : "స్వాతి ప్రత్యేకం"}
        </p>
        <h1 className={`mt-2 text-3xl font-bold text-stone-950 sm:text-4xl ${isEnglish ? "font-serif" : "font-telugu"}`}>
          {isEnglish ? "Special Articles" : "ప్రత్యేక కథనాలు"}
        </h1>
      </header>

      <section
        aria-label={isEnglish ? "Swati special articles" : "స్వాతి ప్రత్యేక కథనాలు"}
        className="space-y-6"
      >
        {articles.map((article) => (
          <article
            key={article.titleTe}
            className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          >
            <div className="bg-stone-100">
              <img
                src={article.image}
                alt={isEnglish ? article.titleEn : article.titleTe}
                className="h-64 w-full object-cover md:h-full md:min-h-80"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-8">
              <h2 className={`text-xl font-bold leading-relaxed text-stone-950 sm:text-2xl ${isEnglish ? "font-serif" : "font-telugu"}`}>
                <a
                  href={article.pdf}
                  onMouseEnter={() => prefetchPdf(article.pdf)}
                  onFocus={() => prefetchPdf(article.pdf)}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                    event.preventDefault()
                    setSelectedArticle(article)
                  }}
                  className="rounded-sm hover:text-brand-crimson focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-crimson"
                >
                  {isEnglish ? article.titleEn : article.titleTe}
                </a>
              </h2>
              <p className={`mt-4 whitespace-pre-line text-sm leading-7 text-stone-700 sm:text-base sm:leading-8 ${isEnglish ? "font-serif" : "font-telugu"}`}>
                {isEnglish ? article.descriptionEn : article.descriptionTe}
              </p>
            </div>
          </article>
        ))}
      </section>
        </>
      )}
    </main>
  )
}
