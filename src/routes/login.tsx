import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { alpha3ToAlpha2 } from 'i18n-iso-countries'
import { isSupportedCountry, isValidPhoneNumber } from 'libphonenumber-js'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLanguage } from '../lib/language'
import { saveSubscriberSession } from '../lib/subscriberSession'
import {
  addNewSubscriber,
  forgotSubscriberPassword,
  getSubscriptionCountries,
  verifySubscriberLogin,
} from '../lib/subscriptionApi'

type AccountMode = 'login' | 'signup' | 'forgotPassword'

type SubscriptionCountry = {
  active: boolean
  country_id: string | number
  countrycode?: string
  currency?: string
}

const copy = {
  en: {
    title: 'Welcome to Swati',
    description: 'Sign in or create an account to continue reading.',
    loginTitle: 'Sign in to your account',
    loginDescription: 'Enter your details to continue reading Swati.',
    signupTitle: 'Sign up for your Swati account',
    signupDescription: 'Join Swati to enjoy your subscription and editions.',
    forgotTitle: 'Password Recovery',
    forgotDescription: 'Enter your email and we’ll help you reset your password.',
    forgotPassword: 'Forgot password?',
    notRegistered: 'Not registered yet?',
    alreadyRegistered: 'Already have an account?',
    backToLogin: 'Back to login',
    signup: 'Sign up',
    name: 'Full name',
    email: 'Email address',
    phone: 'Mobile number',
    phoneCountryUnavailable: 'Phone number validation is unavailable for the selected country.',
    invalidPhoneNumber: 'Enter a valid mobile number for the selected country.',
    country: 'Country',
    selectCountry: 'Select a country',
    loadingCountries: 'Loading countries…',
    countriesUnavailable: 'Countries could not be loaded. Please try again later.',
    password: 'Password',
    passwordRequired: 'Please enter your password.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    confirmPassword: 'Confirm password',
    signInButton: 'Sign in',
    signingIn: 'Signing in…',
    signupButton: 'Sign up',
    signingUp: 'Creating account…',
    sendingResetLink: 'Sending…',
    emailUsernameNote: 'Note: Use your email address as your username when signing in.',
    signupSuccess: 'Your account has been created.',
    resetLinkSent: 'If an account exists for this email, password reset instructions will be sent.',
    sendResetLink: 'Send',
    resetPasswordRequestFailed: 'Unable to send password reset instructions right now. Please try again.',
    loginFailed: 'The email or password is incorrect.',
    loginRequestFailed: 'Unable to sign in right now. Please try again.',
    signupRequestFailed: 'Unable to create your account right now. Please try again.',
    passwordMismatch: 'The passwords do not match.',
    emailAlreadyExists: 'This email ID already exists.',
    pleaseTrySignIn: 'Please try sign in.',
    unavailable: 'Account services are not connected yet. Please try again later.',
    passwordHint: 'Use at least 8 characters, including uppercase and lowercase letters, a number, and a symbol.',
    passwordWeak: 'Use at least 8 characters, including uppercase and lowercase letters, a number, and a symbol.',
  },
  te: {
    title: 'స్వాతికి స్వాగతం',
    description: 'చదవడం కొనసాగించడానికి లాగిన్ చేయండి లేదా ఖాతా సృష్టించండి.',
    loginTitle: 'మీ ఖాతాలోకి లాగిన్ అవ్వండి',
    loginDescription: 'స్వాతి చదవడం కొనసాగించడానికి మీ వివరాలను నమోదు చేయండి.',
    signupTitle: 'మీ స్వాతి ఖాతాను సృష్టించండి',
    signupDescription: 'మీ సభ్యత్వం మరియు సంచికలను ఆస్వాదించడానికి స్వాతిలో చేరండి.',
    forgotTitle: 'పాస్‌వర్డ్ పునరుద్ధరణ',
    forgotDescription: 'పాస్‌వర్డ్ రీసెట్ చేయడానికి మీ ఇమెయిల్ నమోదు చేయండి.',
    forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?',
    notRegistered: 'ఇంకా నమోదు కాలేదా?',
    alreadyRegistered: 'ఇప్పటికే ఖాతా ఉందా?',
    backToLogin: 'లాగిన్‌కు తిరిగి వెళ్ళండి',
    signup: 'సైన్ అప్',
    name: 'పూర్తి పేరు',
    email: 'ఇమెయిల్ చిరునామా',
    phone: 'మొబైల్ నంబర్',
    phoneCountryUnavailable: 'ఎంచుకున్న దేశానికి ఫోన్ నంబర్ ధృవీకరణ అందుబాటులో లేదు.',
    invalidPhoneNumber: 'ఎంచుకున్న దేశానికి సరైన మొబైల్ నంబర్‌ను నమోదు చేయండి.',
    country: 'దేశం',
    selectCountry: 'దేశాన్ని ఎంచుకోండి',
    loadingCountries: 'దేశాలు లోడ్ అవుతున్నాయి…',
    countriesUnavailable: 'దేశాలను లోడ్ చేయలేకపోయాము. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    password: 'పాస్‌వర్డ్',
    passwordRequired: 'దయచేసి మీ పాస్‌వర్డ్ నమోదు చేయండి.',
    showPassword: 'పాస్‌వర్డ్ చూపించు',
    hidePassword: 'పాస్‌వర్డ్ దాచు',
    confirmPassword: 'పాస్‌వర్డ్ నిర్ధారించండి',
    signInButton: 'లాగిన్ చేయండి',
    signingIn: 'లాగిన్ అవుతోంది…',
    signupButton: 'సైన్ అప్ చేయండి',
    signingUp: 'ఖాతా సృష్టిస్తోంది…',
    sendingResetLink: 'పంపిస్తోంది…',
    emailUsernameNote: 'గమనిక: లాగిన్ చేసేటప్పుడు మీ ఇమెయిల్ చిరునామాను వినియోగదారు పేరుగా ఉపయోగించండి.',
    signupSuccess: 'మీ ఖాతా సృష్టించబడింది.',
    resetLinkSent: 'ఈ ఇమెయిల్‌కు ఖాతా ఉంటే, పాస్‌వర్డ్ రీసెట్ సూచనలు పంపబడతాయి.',
    sendResetLink: 'పంపండి',
    resetPasswordRequestFailed: 'ఇప్పుడు పాస్‌వర్డ్ రీసెట్ సూచనలు పంపలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    loginFailed: 'ఇమెయిల్ లేదా పాస్‌వర్డ్ తప్పుగా ఉంది.',
    loginRequestFailed: 'ఇప్పుడు లాగిన్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    signupRequestFailed: 'ఇప్పుడు ఖాతా సృష్టించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    passwordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు.',
    emailAlreadyExists: 'ఈ ఇమెయిల్ ID ఇప్పటికే ఉంది.',
    pleaseTrySignIn: 'దయచేసి లాగిన్ చేయడానికి ప్రయత్నించండి.',
    unavailable: 'ఖాతా సేవలు ఇంకా అనుసంధానించబడలేదు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    passwordHint: 'కనీసం 8 అక్షరాలు, పెద్ద మరియు చిన్న అక్షరాలు, ఒక సంఖ్య, ఒక గుర్తు ఉపయోగించండి.',
    passwordWeak: 'కనీసం 8 అక్షరాలు, పెద్ద మరియు చిన్న అక్షరాలు, ఒక సంఖ్య, ఒక గుర్తు ఉపయోగించండి.',
  },
} as const

export const Route = createFileRoute('/login')({
  head: () => ({
    meta: [
      { title: 'Login — Swathi Publications' },
      { name: 'description', content: 'Sign in, create an account, or reset your Swathi password.' },
    ],
  }),
  component: LoginPage,
})

function getCountryName(code?: string) {
  const regionCode = code?.trim().toUpperCase() === 'IND' ? 'IN' : code?.trim()
  if (!regionCode) return 'Country'

  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(regionCode) || regionCode
  } catch {
    return regionCode
  }
}

function getPhoneRegion(countryCode?: string) {
  const normalizedCode = countryCode?.trim().toUpperCase()
  if (!normalizedCode) return undefined

  const regionCode = normalizedCode.length === 3
    ? alpha3ToAlpha2(normalizedCode)
    : normalizedCode

  return regionCode && isSupportedCountry(regionCode) ? regionCode : undefined
}

function isStrongPassword(password: string) {
  return password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
}

function LoginPage() {
  const { language } = useLanguage()
  const text = copy[language]
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [mode, setMode] = useState<AccountMode>('login')
  const [notice, setNotice] = useState('')
  const [showSignInAction, setShowSignInAction] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)
  const [signupCountryId, setSignupCountryId] = useState('')
  const countriesQuery = useQuery<SubscriptionCountry[]>({
    queryKey: ['subscriptionCountries'],
    queryFn: ({ signal }) => getSubscriptionCountries({ signal }),
    retry: false,
    staleTime: 30 * 60 * 1000,
    enabled: mode === 'signup',
  })
  const countries = (countriesQuery.data || []).filter((country) => country.active)
  const signupCountry =
    countries.find((country) => String(country.country_id) === signupCountryId) ||
    countries.find((country) => country.countrycode?.trim().toUpperCase() === 'IND') ||
    countries[0]

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setShowSignInAction(false)
    const formData = new FormData(event.currentTarget)
    const signupPassword = String(formData.get('password') ?? '')
    if (mode === 'signup' && !isStrongPassword(signupPassword)) {
      setNotice(text.passwordWeak)
      return
    }

    if (mode === 'signup' && formData.get('password') !== formData.get('confirmPassword')) {
      setNotice(text.passwordMismatch)
      return
    }

    if (mode === 'login') {
      const email = String(formData.get('email') ?? '').trim()
      const password = String(formData.get('password') ?? '')
      if (!password) {
        setNotice(text.passwordRequired)
        return
      }

      setIsSubmitting(true)
      setNotice('')

      try {
        const subscriber = await verifySubscriberLogin(email, password)
        if (subscriber.status.toLowerCase() === 'success') {
          const session = {
            subscriber_id: subscriber.subscriber_id,
            subscriber_name: subscriber.subscriber_name,
            email: subscriber.email,
          }
          saveSubscriberSession(session)
          queryClient.setQueryData(['subscriberSession'], session)
          await navigate({ to: '/' })
        } else {
          setNotice(subscriber.message || text.loginFailed)
        }
      } catch (error) {
        setNotice(error instanceof Error ? error.message : text.loginRequestFailed)
      } finally {
        setIsSubmitting(false)
      }

      return
    }

    if (mode === 'signup') {
      const fullName = String(formData.get('name') ?? '').trim()
      const email = String(formData.get('email') ?? '').trim()
      const phone = String(formData.get('phone') ?? '').trim()
      if (!signupCountry) {
        setNotice(text.countriesUnavailable)
        return
      }
      const phoneRegion = getPhoneRegion(signupCountry.countrycode)
      if (!phoneRegion) {
        setNotice(text.phoneCountryUnavailable)
        return
      }
      if (!isValidPhoneNumber(phone, phoneRegion)) {
        setNotice(text.invalidPhoneNumber)
        return
      }

      setIsSubmitting(true)
      setNotice('')

      try {
        const result = await addNewSubscriber({
          fullName,
          email,
          phone,
          address: '',
          city: '',
          state: '',
          postalCode: '',
          country: getCountryName(signupCountry.countrycode),
          password: signupPassword,
          countryId: Number(signupCountry.country_id),
        })
        if (result?.isExisting === true) {
          setNotice(text.emailAlreadyExists)
          setShowSignInAction(true)
          return
        }
        setMode('login')
        setPasswordValue('')
        setNotice(text.signupSuccess)
      } catch (error) {
        setNotice(error instanceof Error ? error.message : text.signupRequestFailed)
      } finally {
        setIsSubmitting(false)
      }

      return
    }

    const email = String(formData.get('email') ?? '').trim()
    setIsSubmitting(true)
    setNotice('')

    try {
      const result = await forgotSubscriberPassword(email)
      setNotice(result?.message || text.resetLinkSent)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : text.resetPasswordRequestFailed)
    } finally {
      setIsSubmitting(false)
    }
  }

  function changeMode(nextMode: AccountMode) {
    setMode(nextMode)
    setPasswordValue('')
    setNotice('')
    setShowSignInAction(false)
  }

  const formTitle = mode === 'login'
    ? text.loginTitle
    : mode === 'signup'
      ? text.signupTitle
      : text.forgotTitle
  const formDescription = mode === 'login'
    ? text.loginDescription
    : mode === 'signup'
      ? text.signupDescription
      : text.forgotDescription

  return (
    <section className="relative overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-[#fff1e5] to-transparent" />
      <div className={`mx-auto ${mode === 'signup' ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="overflow-hidden rounded-2xl border border-[#e5c9a7] bg-white shadow-xl shadow-stone-900/5">
          <div className="h-1.5 bg-brand-crimson" />
          <div className="p-6 sm:p-9">
            <div className="mb-7 text-center">
              <h1 className="mt-2 font-telugu text-2xl font-bold text-stone-900">{formTitle}</h1>
              {/* <p className="mt-2 font-telugu text-sm leading-6 text-stone-600">{formDescription}</p> */}
            </div>

            <form
              onSubmit={handleSubmit}
              autoComplete="off"
              className={mode === 'signup' ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4'}
            >
              {mode === 'signup' && (
                <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                  {text.name}
                  <span className="relative">
                    <UserRound aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={150}
                      className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-3 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                    />
                  </span>
                </label>
              )}

              <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                {text.email}
                <span className="relative">
                  <Mail aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-3 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                  />
                </span>
              </label>

              {mode === 'signup' && (
                <>
                  <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                    {text.phone}
                    <span className="relative">
                      <Phone aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        required
                        maxLength={20}
                        onChange={(event) => {
                          event.currentTarget.value = event.currentTarget.value.replace(/[^0-9+\s().-]/g, '')
                        }}
                        className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-3 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                      />
                    </span>
                  </label>
                  <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                    {text.country}
                    <select
                      name="countryId"
                      value={signupCountry?.country_id ?? ''}
                      onChange={(event) => setSignupCountryId(event.target.value)}
                      required
                      disabled={countriesQuery.isLoading || countries.length === 0}
                      className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {!signupCountry && (
                        <option value="">
                          {countriesQuery.isLoading ? text.loadingCountries : text.selectCountry}
                        </option>
                      )}
                      {countries.map((country) => (
                        <option key={country.country_id} value={country.country_id}>
                          {getCountryName(country.countrycode)}
                          {country.currency ? ` (${country.currency})` : ''}
                        </option>
                      ))}
                    </select>
                  </label>
                  {countriesQuery.isError && (
                    <p role="alert" className="font-telugu text-sm text-red-700 sm:col-span-2">
                      {countriesQuery.error instanceof Error
                        ? countriesQuery.error.message
                        : text.countriesUnavailable}
                    </p>
                  )}
                </>
              )}

              {mode !== 'forgotPassword' && (
                <div className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                  <span className="flex items-center justify-between gap-3">
                    <label htmlFor="password">{text.password}</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => changeMode('forgotPassword')}
                        className="text-xs font-semibold text-brand-crimson hover:underline"
                      >
                        {text.forgotPassword}
                      </button>
                    )}
                  </span>
                  <span className="relative">
                    <LockKeyhole aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="password"
                      name="password"
                      type={isPasswordVisible ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'off' : 'new-password'}
                      value={passwordValue}
                      onChange={(event) => setPasswordValue(event.target.value)}
                      required
                      minLength={mode === 'signup' ? 8 : undefined}
                      className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-10 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                    />
                    <button
                      type="button"
                      onClick={() => setIsPasswordVisible((visible) => !visible)}
                      aria-label={isPasswordVisible ? text.hidePassword : text.showPassword}
                      aria-pressed={isPasswordVisible}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-stone-500 hover:text-stone-700 focus:outline-none focus:ring-2 focus:ring-brand-crimson"
                    >
                      {isPasswordVisible
                        ? <EyeOff aria-hidden="true" className="h-4 w-4" />
                        : <Eye aria-hidden="true" className="h-4 w-4" />}
                    </button>
                  </span>
                </div>
              )}

              {mode === 'signup' && (
                <>
                  <div className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                    <label htmlFor="confirmPassword">{text.confirmPassword}</label>
                    <span className="relative">
                      <LockKeyhole aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={isConfirmPasswordVisible ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-10 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                      />
                      <button
                        type="button"
                        onClick={() => setIsConfirmPasswordVisible((visible) => !visible)}
                        aria-label={isConfirmPasswordVisible ? text.hidePassword : text.showPassword}
                        aria-pressed={isConfirmPasswordVisible}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-stone-500 hover:text-stone-700 focus:outline-none focus:ring-2 focus:ring-brand-crimson"
                      >
                        {isConfirmPasswordVisible
                          ? <EyeOff aria-hidden="true" className="h-4 w-4" />
                          : <Eye aria-hidden="true" className="h-4 w-4" />}
                      </button>
                    </span>
                  </div>
                  <p className="-mt-2 font-telugu text-xs text-stone-500 sm:col-span-2">{text.passwordHint}</p>
                </>
              )}

              {notice && (
                <div
                  role="status"
                  className={`rounded-lg border border-amber-200 bg-amber-50 p-3 font-telugu text-sm text-amber-900 ${mode === 'signup' ? 'sm:col-span-2' : ''}`}
                >
                  <span>{notice}</span>
                  {showSignInAction && (
                    <button
                      type="button"
                      onClick={() => changeMode('login')}
                      className="ml-1 font-bold text-brand-crimson underline underline-offset-2"
                    >
                      {text.pleaseTrySignIn}
                    </button>
                  )}
                </div>
              )}

              {mode === 'signup' && (
                <p className="-mt-2 font-telugu text-xs text-stone-500 sm:col-span-2">
                  {text.emailUsernameNote}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-crimson font-telugu font-bold text-white transition-colors hover:bg-brand-darkRed focus:outline-none focus:ring-2 focus:ring-brand-crimson focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                  mode === 'login'
                    ? 'h-14 px-6 text-base'
                    : 'h-11 px-4 text-sm'
                } ${mode === 'signup' ? 'sm:col-span-2' : ''}`}
              >
                {mode === 'login'
                  ? isSubmitting
                    ? text.signingIn
                    : text.signInButton
                  : mode === 'signup'
                    ? isSubmitting
                      ? text.signingUp
                      : text.signupButton
                    : isSubmitting
                      ? text.sendingResetLink
                      : text.sendResetLink}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 border-t border-stone-100 pt-5 text-center font-telugu text-sm text-stone-600">
              {mode === 'login' && (
                <p>
                  {text.notRegistered}{' '}
                  <button
                    type="button"
                    onClick={() => changeMode('signup')}
                    className="font-bold text-brand-crimson hover:underline"
                  >
                    {text.signup}
                  </button>
                </p>
              )}
              {mode === 'signup' && (
                <p>
                  {text.alreadyRegistered}{' '}
                  <button
                    type="button"
                    onClick={() => changeMode('login')}
                    className="font-bold text-brand-crimson hover:underline"
                  >
                    {text.signInButton}
                  </button>
                </p>
              )}
              {mode === 'forgotPassword' && (
                <button
                  type="button"
                  onClick={() => changeMode('login')}
                  className="font-bold text-brand-crimson hover:underline"
                >
                  {text.backToLogin}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
