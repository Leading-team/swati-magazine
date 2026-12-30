import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  BookOpen,
  Gift,
  Mail,
  Megaphone,
  PencilLine,
  Phone,
  Truck,
} from 'lucide-react'
import cover1 from '../assets/cover1.jpg'
import cover2 from '../assets/cover2.jpg'
import noImage from '../assets/noimage.png'
import atHomeImage from '../assets/atHome.jpg'
import {
  fallbackContactDetails,
  fallbackSectionDetails,
  issueHighlights,
  specialStories,
  storyCategories,
  type ContactEmailDetail,
  type IssueItem,
  type MenuSection,
  type MenuSectionResponse,
} from '../data/homepage-fallback'
import { getMenuSectionsById } from '../lib/menus'
import { useLanguage } from '../lib/language'
import { getContactEmailDetails } from '../lib/subscriptionApi'
import type { ReactNode, SyntheticEvent } from 'react'

type StoryItem = {
  title: string
  text?: string
  description?: string
  image: string
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.onerror = null
  event.currentTarget.src = noImage
}

function removeExpiredBlobSasUrls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(removeExpiredBlobSasUrls)
  if (!value || typeof value !== 'object') return value

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      if (
        typeof item === 'string' &&
        /^https:\/\/[^/?]+\.blob\.core\.windows\.net\//i.test(item)
      ) {
        try {
          const url = new URL(item)
          const expiry = url.searchParams.get('se')
          if (expiry && !Number.isNaN(Date.parse(expiry)) && Date.parse(expiry) <= Date.now()) {
            return [key, '']
          }
        } catch {
          return [key, item]
        }
      }
      return [key, removeExpiredBlobSasUrls(item)]
    }),
  )
}

export const Route = createFileRoute('/')({
  component: IndexComponent,
})
function SectionHeading({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="flex items-end justify-between gap-4 pb-2">
      <div>
        <h2 className="mt-1 font-telugu text-2xl font-bold text-stone-950 sm:text-3xl">
          {children}
        </h2>
        <div className="h-0.5 w-9 bg-brand-crimson" />
      </div>
    </div>
  )
}

function IndexComponent() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'
  const {
    data: sectionDetails,
    isLoading: isLoadingSections,
    isError: hasSectionError,
  } = useQuery<MenuSectionResponse[]>({
    queryKey: ['menuSections', 1, language],
    queryFn: ({ signal }) => getMenuSectionsById(1, { language, signal }),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
  const {
    data: contactDetails,
    isLoading: isLoadingContactDetails,
    isError: hasContactDetailsError,
  } = useQuery<ContactEmailDetail[]>({
    queryKey: ['contactEmailDetails'],
    queryFn: ({ signal }) => getContactEmailDetails({ signal }),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
  const fetchedActiveContactDetails = hasContactDetailsError
    ? []
    : contactDetails?.filter((contact) => contact.active) ?? []
  const hasSectionData =
    !hasSectionError &&
    (sectionDetails?.some((menu) => Array.isArray(menu.sections) && menu.sections.length > 0) ?? false)
  const isUsingStaticContent =
    hasSectionError ||
    (!isLoadingSections && !hasSectionData) ||
    hasContactDetailsError ||
    (!isLoadingContactDetails && fetchedActiveContactDetails.length === 0)

  const sections = (
    removeExpiredBlobSasUrls(
      hasSectionData ? sectionDetails ?? [] : fallbackSectionDetails,
    ) as MenuSectionResponse[]
  ).flatMap(
    (menu) => (Array.isArray(menu.sections) ? menu.sections : []),
  )
  const activeContactDetails = fetchedActiveContactDetails.length
    ? fetchedActiveContactDetails
    : fallbackContactDetails
  const getSection = (name: string) =>
    sections.find((section) => section.sectionName?.trim().toLowerCase() === name)
  const getSectionHeading = (
    section: MenuSection | undefined,
    teluguFallback: string,
    englishFallback: string,
  ) => {
    const sectionTitle = section?.sectionTitle?.trim()
    const sectionName = section?.sectionName?.trim()

    if (isEnglish) {
      return sectionName || sectionTitle || englishFallback
    }

    return sectionTitle || teluguFallback
  }
  const getLocalizedText = (value?: string, englishValue?: string) => {
    const teluguValue = value?.trim()
    const englishText = englishValue?.trim()

    if (isEnglish) {
      return englishText || teluguValue || ''
    }

    return teluguValue || englishText || ''
  }
  const editionSection = getSection('editions')
  const specialSection = getSection('special')
  const storiesSection = getSection('articles')
  const journeySection = getSection('journey')
  const aboutSection = getSection('aboutus')
  const issueItems: IssueItem[] = editionSection?.tiles?.length
    ? editionSection.tiles.map((tile, index) => ({
      title: getLocalizedText(tile.title, tile.titleEn),
      description: getLocalizedText(tile.text, tile.textEn),
      icon: getLocalizedText(tile.title, tile.titleEn) || tile.title || tile.titleEn || '',
      image: tile.image?.trim(),
      color: issueHighlights[index % issueHighlights.length].color,
    }))
    : issueHighlights
  const specialItems = specialSection?.tiles?.length
    ? specialSection.tiles.map((tile, index) => ({
      category: specialStories[index % specialStories.length].category,
      title: getLocalizedText(tile.title, tile.titleEn),
      description: getLocalizedText(tile.text, tile.textEn),
      image:
        tile.image?.trim() || specialStories[index % specialStories.length].image,
      tone: specialStories[index % specialStories.length].tone,
    }))
    : specialStories
  const storyItems: StoryItem[] = storiesSection?.tiles?.length
    ? storiesSection.tiles.map((tile, index) => ({
      title: getLocalizedText(tile.title, tile.titleEn),
      text: getLocalizedText(tile.text, tile.textEn),
      image:
        tile.image?.trim() ||
        `https://images.unsplash.com/${storyCategories[index % storyCategories.length].image}?auto=format&fit=crop&w=480&q=80`,
    }))
    : storyCategories.map((story) => ({
      title: story.title,
      text: story.description,
      image: `https://images.unsplash.com/${story.image}?auto=format&fit=crop&w=480&q=80`,
    }))
  const journeyTile = journeySection?.tiles?.[0]
  const aboutTile = aboutSection?.tiles?.[0]

  return (
    <div className="homePage">
      <h1 className="sr-only">{isEnglish ? 'Swati Magazine' : 'స్వాతి పత్రిక'}</h1>
      {isUsingStaticContent && (
        <p role="status" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {isEnglish
            ? 'Server error. Loading static content.'
            : 'సర్వర్ లోపం. స్థిర కంటెంట్‌ను లోడ్ చేస్తున్నాము.'}
        </p>
      )}
      <section className="hero grid">
        <div className="relative grid min-h-[280px] grid-cols-2 items-center justify-items-center gap-3 overflow-hidden sm:min-h-[360px] sm:gap-4">
          <img
            src={editionSection?.coverImage?.trim() || cover1}
            alt={isEnglish ? 'Cover of the latest Swati issue' : 'స్వాతి తాజా సంచిక ముఖచిత్రం'}
            className="relative h-[260px] w-full max-w-[190px] -rotate-2 rounded-[12px] object-contain [clip-path:inset(6px_0)] shadow-[0_14px_20px_-6px_rgba(74,22,22,0.55),0_4px_8px_rgba(0,0,0,0.2)] sm:h-[340px] lg:h-[380px]"
            onError={handleImageError}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <img
            src={cover2}
            alt={isEnglish ? 'Cover of another Swati issue' : 'స్వాతి మరో సంచిక ముఖచిత్రం'}
            className="relative h-[260px] w-full max-w-[190px] rotate-2 rounded-[12px] object-contain [clip-path:inset(6px_0)] shadow-[0_14px_20px_-6px_rgba(74,22,22,0.55),0_4px_8px_rgba(0,0,0,0.2)] sm:h-[340px] lg:h-[380px]"
            onError={handleImageError}
            loading="eager"
            decoding="async"
          />
        </div>

        <div
          id="current-issue"
          className="flex w-full min-w-0 max-w-[34rem] flex-col justify-center p-1 sm:p-3"
        >
          <SectionHeading>
            {getSectionHeading(editionSection, 'ఈ సంచిక', 'Current Issue')}
          </SectionHeading>
 
          <div className="">
            {issueItems.map((item, index) => (
              <article key={item.title} className="flex items-center gap-2 border border-stone-100 px-1 py-1">
                {item.image ? (
                  <img
                    src={item.image}
                    alt=""
                    className="h-20 w-20 shrink-0 rounded-lg object-cover shadow-sm"
                    onError={handleImageError}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                ) : (
                  <div
                    className={`flex h-20 w-20 shrink-0 items-center justify-center font-telugu text-[10px] font-bold ${item.color || issueHighlights[index % issueHighlights.length].color}`}
                  >
                    {item.icon}
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-telugu text-base font-bold text-stone-900">{item.title}</h2>
                  <p className="mt-0.5 font-telugu text-[14px] leading-5 text-stone-600">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* <a
            href="#stories"
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-md bg-brand-crimson px-5 py-2 font-telugu text-sm font-bold text-white shadow-[0_12px_25px_-15px_rgba(127,29,29,0.7)] transition hover:-translate-y-0.5 hover:bg-brand-darkRed"
          >
            {isEnglish ? 'Read this issue' : 'ఈ సంచికను చదవండి'} <ArrowRight className="h-4 w-4" />
          </a> */}
        </div>

        <aside
          id="subscribe"
          className="relative flex min-h-[22rem] flex-col gap-3 overflow-hidden rounded-2xl border border-red-100 bg-gradient-to-br from-white via-[#fffaf5] to-red-50 p-3 text-stone-800 shadow-[0_18px_35px_-25px_rgba(80,22,22,0.35)] sm:p-4"
        >
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-red-200/70" />
          <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full border border-red-200/50" />

          <div className="relative z-10 text-center">
            <h2 className="font-telugu text-[1.65rem] font-bold leading-tight text-stone-900">
              <span>{isEnglish ? 'Swati' : 'స్వాతి'}</span>
              <span className="block text-red-700">
                {isEnglish ? 'At Your Home' : 'మీ ఇంటికి'}
              </span>
            </h2>
          </div>

          <div className="relative z-10 grid grid-cols-[minmax(76px,0.65fr)_minmax(0,1.35fr)] items-stretch gap-3">
            <div className="relative min-h-28 overflow-hidden rounded-xl shadow-md">
              <img
                src={atHomeImage}
                alt={isEnglish ? 'A Swati magazine delivered to a reader' : 'పాఠకునికి అందజేస్తున్న స్వాతి పత్రిక'}
                className="absolute inset-0 h-full w-full object-cover object-[38%_center]"
                loading="eager"
                decoding="async"
              />
            </div>

            <div className="flex min-w-0 flex-col items-start justify-center">
              <p className="font-telugu text-xs font-medium leading-5 text-stone-800">
                {isEnglish
                  ? 'Connecting with Telugu families for 43 years…'
                  : '43 ఏళ్లుగా తెలుగు కుటుంబాలతో కలిసి...'}
              </p>
              <p className="mt-2 font-telugu text-xs leading-5 text-stone-600">
                {isEnglish
                  ? 'Swathi Saparivara monthly magazines will be sent to your home.'
                  : 'స్వాతి సపరివార, మాస పత్రికలను మీ ఇంటికి పంపబడును.'}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-1 flex justify-center">
            <Link
              to="/subscription"
              className="inline-flex w-fit items-center gap-2 rounded-md bg-brand-crimson px-5 py-2 font-telugu text-sm font-bold text-white shadow-[0_12px_25px_-15px_rgba(127,29,29,0.7)] transition hover:-translate-y-0.5 hover:bg-brand-darkRed"
            >
              {isEnglish ? 'Subscribe now' : 'సభ్యత్వం పొందండి'} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative z-10">
            <div className="grid grid-cols-3 gap-1.5 border-t border-red-100 pt-3 text-center text-[10px] font-medium text-stone-600">
              <span className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200/80 bg-white/70 p-2">
                <Truck className="h-4 w-4 text-brand-crimson" />
                {isEnglish ? 'Delivered' : 'మీ ఇంటికి'}
                <br />
                {isEnglish ? 'to your door' : 'నేరుగా'}
              </span>
              <span className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200/80 bg-white/70 p-2">
                <BookOpen className="h-4 w-4 text-brand-crimson" />
                {isEnglish ? 'Print' : 'ప్రింట్'}
              </span>
              <span className="flex flex-col items-center gap-1.5 rounded-xl border border-stone-200/80 bg-white/70 p-2">
                <Gift className="h-4 w-4 text-brand-crimson" />
                {isEnglish ? <>Special <br /> offers</> : <>ప్రత్యేక <br /> ఆఫర్లు</>}
              </span>
            </div>
          </div>
        </aside>
      </section>

      <section id="special-section" className="special-section">
        <div className="section-heading">
          <SectionHeading>
            {getSectionHeading(specialSection, 'స్వాతి ప్రత్యేకం', 'Swati Specials')}
          </SectionHeading>
          {/* <a href="/special">
            {isEnglish ? 'More special stories' : 'మరిన్ని ప్రత్యేకం'} <ArrowRight size={14} />
          </a> */}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
          {specialItems.map((story, index) => (
            <article
              key={`${story.title}-${index}`}
              className="group flex min-w-0 flex-col overflow-hidden"
            >
              <img
                src={story.image}
                alt=""
                loading="lazy"
                decoding="async"
                onError={handleImageError}
                className="mx-auto aspect-square w-full max-w-[240px] rounded-lg object-contain transition duration-500 group-hover:scale-105"
              />
              <div className="mx-auto w-full max-w-[240px] pt-2">
                <h3 className="font-telugu font-bold text-stone-800">{story.title}</h3>
                <p className="mt-1 font-telugu text-[12px] leading-5 text-stone-600">{story.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="stories" className="stories-section">
        <div className="section-heading">
          <SectionHeading>
            {getSectionHeading(storiesSection, 'కథనాలు', 'Stories')}
          </SectionHeading>
          {/* <a href="/editions">
            {isEnglish ? 'More articles' : 'మరిన్ని కథనాలు'} <ArrowRight size={14} />
          </a> */}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {storyItems.map((story, index) => (
            <a
              key={`${story.title}-${index}`}
              href="#current-issue"
              className="group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-rose-50">
                <img
                  src={story.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full rounded-lg object-cover shadow-sm transition duration-500 group-hover:scale-105"
                  onError={handleImageError}
                />
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="font-telugu font-bold text-stone-800">{story.title}</h3>
                <p className="mt-1 font-telugu text-[12px] leading-5 text-stone-500">
                  {story.text ?? story.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>
      <section
        id="journey"
        className="grid overflow-hidden bg-[#f2e8dc] md:grid-cols-[0.85fr_1.15fr]"
      >
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <SectionHeading>
            {getSectionHeading(journeySection, 'స్వాతి గురించి', 'About Swati')}
          </SectionHeading>
          <p className="mt-2 text-2xl font-semibold tracking-[0.12em] text-stone-500">
            {getLocalizedText(journeyTile?.title, journeyTile?.titleEn) || '1984 — 2026'}
          </p>
          <p className="mt-4 max-w-md font-telugu text-sm leading-7 text-stone-600">
            {getLocalizedText(journeyTile?.text, journeyTile?.textEn) || (isEnglish
              ? "Swati's journey continues with the love of Telugu families, stories and memories…"
              : 'తెలుగు కుటుంబాల ప్రేమాభిమానాలతో, కథలతో, జ్ఞాపకాలతో సాగుతున్న స్వాతి ప్రయాణం...')}
          </p>
          {/* <a
            
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-md bg-brand-crimson px-5 py-2 font-telugu text-sm font-bold text-white shadow-[0_12px_25px_-15px_rgba(127,29,29,0.7)] transition hover:-translate-y-0.5 hover:bg-brand-darkRed"
          >
            {isEnglish ? 'Explore our journey' : 'మా ప్రయాణం గురించి'} <ArrowRight className="h-4 w-4" />
          </a> */}
        </div>
        <div className="journey-row">
          <img
            className="journey-banner"
            src={journeySection?.tiles?.[0]?.image}
            alt="Books representing Swati's 43-year journey"
            onError={handleImageError}
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <div className="about-sections grid overflow-hidden border border-stone-200 md:grid-cols-[1.3fr_1fr]">
        <section id="about" className="about-hero flex min-h-[210px] items-center px-5 py-5 sm:px-8 sm:py-6">
          <div className="max-w-sm">
            <SectionHeading>
              {getSectionHeading(aboutSection, 'స్వాతి గురించి', 'About Swati')}
            </SectionHeading>
            <p className="mt-3 line-clamp-2 max-w-xs font-telugu text-sm leading-6 text-stone-700">
              {getLocalizedText(aboutTile?.title, aboutTile?.titleEn) || getLocalizedText(aboutTile?.text, aboutTile?.textEn) || (isEnglish
                ? "The story of Swati's 43-year journey alongside Telugu families…"
                : '43 సంవత్సరాలుగా తెలుగు కుటుంబాలతో కలిసి ప్రయాణిస్తున్న స్వాతి కథ...')}
            </p>
            {/* <a
              
              className="mt-4 inline-flex w-fit items-center gap-2 rounded-md bg-brand-crimson px-5 py-2 font-telugu text-sm font-bold text-white shadow-[0_12px_25px_-15px_rgba(127,29,29,0.7)] transition hover:-translate-y-0.5 hover:bg-brand-darkRed"
            >
              {isEnglish ? 'Learn about us' : 'మా గురించి తెలుసుకోండి'} <ArrowRight className="h-4 w-4" />
            </a> */}
          </div>
        </section>

        <section id="contact" className="flex flex-col justify-center gap-3 bg-[#fffaf5] px-5 py-5 sm:px-6">
          <div>
            <SectionHeading>
              {isEnglish ? 'Contact us' : 'సంప్రదించండి'}
            </SectionHeading>
            <p className="mt-1 font-telugu text-xs leading-5 text-stone-600">
              {isEnglish
                ? 'Your thoughts, suggestions and support mean a lot to us.'
                : 'మీ అభిప్రాయాలు, సూచనలు, సహకారం మాకు ఎంతో విలువైనవి.'}
            </p>
          </div>
          {isLoadingContactDetails && (
            <p role="status" className="font-telugu text-xs text-stone-600">
              {isEnglish ? 'Loading contact details…' : 'సంప్రదింపు వివరాలు లోడ్ అవుతున్నాయి…'}
            </p>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {activeContactDetails.map((contact) => {
              const Icon =
                contact.id === 1 ? Megaphone : contact.id === 2 ? PencilLine : Mail
              const description = isEnglish
                ? contact.id === 1
                  ? 'Advertise with us'
                  : contact.id === 2
                    ? 'Join us'
                    : 'General enquiries'
                : contact.description

              return (
                <div key={contact.id} className="flex min-w-0 flex-col items-center rounded-xl bg-[#f4e8d9] px-2 py-3 text-center">
                  <Icon className="h-5 w-5 shrink-0 text-brand-crimson" />
                  <h3 className="mt-2 font-telugu text-xs font-bold text-stone-800">
                    {description}
                  </h3>
                  <div className="mt-1 flex flex-col items-center justify-center text-[10px] font-bold leading-4 text-brand-crimson">
                    <a
                      href={`mailto:${contact.email}`}
                      className="whitespace-nowrap text-[9px] hover:underline sm:text-[10px]"
                    >
                      {contact.email}
                    </a>
                    {contact.mobile && (
                      <a
                        href={`tel:${contact.mobile}`}
                        className="inline-flex items-center gap-1 hover:underline"
                      >
                        <Phone aria-hidden="true" className="h-3 w-3" />
                        {contact.mobile}
                      </a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>

  )
}
