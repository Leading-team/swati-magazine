import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { LogOut, Menu, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../lib/language'
import { getAllMenus, getMenuSectionsById } from '../lib/menus'
import { isCancellationError } from '../lib/errors'
import {
  clearSubscriberSession,
  getSubscriberSession,
  type SubscriberSession,
} from '../lib/subscriberSession'
import brandImage from '../assets/header-brand.jpg'
import wordmarkImage from '../assets/header-wordmark.jpg'
import loginNowImage from '../assets/loginnow.webp'


type MenuItem = {
  id: number | string
  label: string
  to: string
}

const defaultMenus = [
  { id: 1, label: 'మన స్వాతి', to: '/' },
  { id: 2, label: 'సంచికలు', to: '/editions' },
  { id: 3, label: 'స్వాతి ప్రత్యేకం', to: '/special' },
  { id: 4, label: 'మా స్ఫూర్తి/సృష్టికర్తలు', to: '/creators' },
  { id: 5, label: 'మా 43 ఏళ్ల ప్రయాణం', to: '/journey' },
  { id: 6, label: 'సబ్‌స్క్రిప్షన్', to: '/subscription' },
  { id: 7, label: 'సంప్రదించండి', to: '/contact' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [menuDetailsError, setMenuDetailsError] = useState('')
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { language, setLanguage } = useLanguage()
  const { data: subscriberSession } = useQuery<SubscriberSession | null>({
    queryKey: ['subscriberSession'],
    queryFn: getSubscriberSession,
    initialData: getSubscriberSession,
    enabled: false,
  })
  const {
    data: fetchedMenus,
    isError,
    error,
  } = useQuery<MenuItem[]>({
    queryKey: ['menus', language],
    queryFn: () => getAllMenus({ language }),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
  const menus = fetchedMenus?.length ? fetchedMenus : defaultMenus
  const loginLabel = language === 'te' ? 'లాగిన్' : 'Login'
  const logoutLabel = language === 'te' ? 'లాగ్ అవుట్' : 'Logout'
  const formattedDate = new Intl.DateTimeFormat(language === 'te' ? 'te-IN' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date())
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const activeMenuId = menus.find((item) => {
    if (/^https?:\/\//i.test(item.to)) return false
    const itemPath = item.to.replace(/\/+$/, '') || '/'
    return pathname === itemPath || (itemPath !== '/' && pathname.startsWith(`${itemPath}/`))
  })?.id

  function handleLogout() {
    clearSubscriberSession()
    queryClient.setQueryData(['subscriberSession'], null)
    void navigate({ to: '/' })
  }

  function renderMenuLink(item: MenuItem, mobile = false) {
    const active = item.id === activeMenuId
    const external = /^https?:\/\//i.test(item.to)

    const className = mobile
      ? `relative inline-block w-fit px-2 py-2 text-base font-medium transition-colors ${
          active
            ? 'text-red-700 after:absolute after:inset-x-2 after:bottom-1 after:h-0.5 after:bg-red-700'
            : 'text-stone-800 hover:text-red-700'
        }`
      : `flex-1 border-r border-stone-200 px-2 text-center text-base font-medium leading-6 transition-colors last:border-r-0 ${
          active ? 'text-red-700' : 'text-stone-900 hover:text-red-700'
        }`
    const content = mobile ? (
      item.label
    ) : (
      <span
        className={
          active
            ? 'relative inline-block pb-1 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-red-700'
            : 'inline-block'
        }
      >
        {item.label}
      </span>
    )
    const onClick = () => {
      if (mobile) setOpen(false)
      setMenuDetailsError('')
      void queryClient.fetchQuery({
        queryKey: ['menuSections', item.id, language],
        queryFn: ({ signal }) =>
          getMenuSectionsById(item.id, { language, signal }),
        staleTime: 5 * 60 * 1000,
      }).catch((requestError: unknown) => {
        if (isCancellationError(requestError)) return
        setMenuDetailsError(
          requestError instanceof Error
            ? requestError.message
            : 'Unable to load menu details.',
        )
      })
    }

    return external ? (
      <a
        key={item.id}
        href={item.to}
        target="_blank"
        rel="noreferrer"
        aria-current={active ? 'page' : undefined}
        onClick={onClick}
        className={className}
        style={{ flexGrow: mobile ? undefined : Math.max(item.label.length, 1) }}
      >
        {content}
      </a>
    ) : (
      <Link
        key={item.id}
        to={item.to}
        preload="intent"
        aria-current={active ? 'page' : undefined}
        onClick={onClick}
        className={className}
        style={{ flexGrow: mobile ? undefined : Math.max(item.label.length, 1) }}
      >
        {content}
      </Link>
    )
  }

  return (
    <header className="sticky top-0 z-40 bg-brand-crimson text-white shadow-sm">
      <div className="border-b border-white/15">
        <div
          className="site-header-banner mx-auto grid max-w-7xl items-center px-5 py-3 sm:py-4"
          style={{
            backgroundImage: `url(${brandImage})`,
            minHeight: 'clamp(72px, 8vw, 112px)',
          }}
        >
          <div className="flex -translate-y-1 flex-col items-center justify-self-end">
            <a href="/" className="block" aria-label="Swati Publications home">
              <img
                src={wordmarkImage}
                alt="Swati Publications"
                className="h-auto max-h-12 w-36 object-contain sm:max-h-14 sm:w-48"
              />
            </a>
            <p className="mt-2 w-36 text-center text-[10px] font-medium leading-tight text-white sm:w-48 sm:text-xs">
              {formattedDate}
            </p>
          </div>
        </div>
      </div>

      <div className="border-b border-stone-200 bg-white text-stone-900">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-2.5">
          <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 items-center md:flex">
            {menus.map((item) => renderMenuLink(item))}
          </nav>

          <select
            aria-label="Select language"
            value={language}
            onChange={(event) => {
              if (event.target.value === 'te' || event.target.value === 'en') {
                setLanguage(event.target.value)
              }
            }}
            className="ml-auto shrink-0 border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800"
          >
            <option value="te">తెలుగు</option>
            <option value="en">English</option>
          </select>

          {subscriberSession ? (
            <div className="group relative shrink-0">
              <button
                type="button"
                aria-label={subscriberSession.subscriber_name}
                aria-haspopup="menu"
                title={subscriberSession.subscriber_name}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-brand-crimson text-brand-crimson transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-brand-crimson/30"
              >
                <UserRound aria-hidden="true" className="h-4 w-4 shrink-0" />
              </button>
              <div
                role="menu"
                className="invisible absolute right-0 top-full z-50 mt-1 w-44 translate-y-1 rounded-md border border-stone-200 bg-white py-1 opacity-0 shadow-lg transition-all duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100"
              >
                <Link
                  to="/order-history"
                  preload="intent"
                  role="menuitem"
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-stone-800 hover:bg-red-50 hover:text-brand-crimson"
                >
                  <UserRound aria-hidden="true" className="h-4 w-4" />
                  {language === 'te' ? 'ఆర్డర్ చరిత్ర' : 'Order history'}
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium text-stone-800 hover:bg-red-50 hover:text-brand-crimson"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  {logoutLabel}
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              preload="intent"
              aria-label={loginLabel}
              title={loginLabel}
              className="inline-flex h-10 shrink-0 items-center transition-opacity hover:opacity-90"
            >
              <img
                src={loginNowImage}
                alt=""
                aria-hidden="true"
                className="h-24 w-auto object-contain"
              />
            </Link>
          )}

          <button
            type="button"
            className="text-stone-700 transition-colors hover:text-brand-crimson md:hidden"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((isOpen) => !isOpen)}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-navigation" className="border-b border-stone-200 bg-white md:hidden">
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-3">
            {menus.map((item) => renderMenuLink(item, true))}
          </nav>
        </div>
      )}

      {menuDetailsError && (
        <p role="alert" className="bg-amber-50 px-5 py-2 text-center text-xs text-amber-900">
          {menuDetailsError}
        </p>
      )}

      {/* {isError && (
        <p role="status" className="bg-amber-50 px-5 py-2 text-center text-xs text-amber-900">
          Navigation menus could not be loaded. Showing default links. {error.message}
        </p>
      )} */}
    </header>
  )
}
