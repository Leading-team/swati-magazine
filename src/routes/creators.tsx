import { createFileRoute } from '@tanstack/react-router'
import { useLanguage } from '../lib/language'
import inspirationImage from '../assets/inspiration-page.png'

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
    <section className="mx-auto max-w-7xl">
      <img
        src={inspirationImage}
        alt={isEnglish ? 'Swathi inspirations' : 'స్వాతి స్ఫూర్తి'}
        className="mt-6 mx-auto block h-auto w-full max-w-5xl"
        loading="eager"
        decoding="async"
      />
    </section>
  )
}
