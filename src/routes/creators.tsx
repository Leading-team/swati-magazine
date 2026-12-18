import { createFileRoute } from '@tanstack/react-router'
import { useLanguage } from '../lib/language'
import creationsImage from '../assets/creations-page.png'

export const Route = createFileRoute('/creators')({
  head: () => ({
    meta: [
      { title: 'Creators — Swathi Publications' },
      { name: 'description', content: 'Explore creations from Swathi Publications.' },
    ],
  }),
  component: CreatorsPage,
})

function CreatorsPage() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">
      <h1 className="font-telugu text-2xl font-bold text-stone-900 sm:text-3xl">
        {isEnglish ? 'Creators' : 'సృష్టికర్తలు'}
      </h1>
      <p className="mt-2 font-telugu text-sm text-stone-600">
        {isEnglish
          ? 'Explore creations from Swathi Publications.'
          : 'స్వాతి సృష్టికర్తల రచనలను చూడండి.'}
      </p>
      <img
        src={creationsImage}
        alt={isEnglish ? 'Swathi creators and their works' : 'స్వాతి సృష్టికర్తలు మరియు వారి రచనలు'}
        className="mt-6 mx-auto block h-auto w-full max-w-5xl rounded-xl border border-stone-200 shadow-sm"
        loading="eager"
        decoding="async"
      />
    </section>
  )
}
