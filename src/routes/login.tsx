import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { ArrowRight, BookOpen, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLanguage } from '../lib/language'
import { login } from '../lib/subscriptionApi'

type AccountMode = 'login' | 'signup' | 'forgotPassword'

const copy = {
  en: {
    title: 'Welcome to Swati',
    description: 'Sign in or create an account to continue reading.',
    loginTitle: 'Sign in to your account',
    loginDescription: 'Enter your details to continue reading Swati.',
    signupTitle: 'Create your Swati account',
    signupDescription: 'Join Swati to enjoy your subscription and editions.',
    forgotTitle: 'Reset your password',
    forgotDescription: 'Enter your email and we’ll help you reset your password.',
    forgotPassword: 'Forgot password?',
    notRegistered: 'Not registered yet?',
    alreadyRegistered: 'Already have an account?',
    backToLogin: 'Back to login',
    signup: 'Sign up',
    name: 'Full name',
    email: 'Email address',
    password: 'Password',
    confirmPassword: 'Confirm password',
    signInButton: 'Sign in',
    signingIn: 'Signing in…',
    signupButton: 'Create account',
    sendResetLink: 'Send reset link',
    loginFailed: 'The email or password is incorrect.',
    loginRequestFailed: 'Unable to sign in right now. Please try again.',
    passwordMismatch: 'The passwords do not match.',
    unavailable: 'Account services are not connected yet. Please try again later.',
    passwordHint: 'Use at least 8 characters.',
  },
  te: {
    title: 'స్వాతికి స్వాగతం',
    description: 'చదవడం కొనసాగించడానికి లాగిన్ చేయండి లేదా ఖాతా సృష్టించండి.',
    loginTitle: 'మీ ఖాతాలోకి లాగిన్ అవ్వండి',
    loginDescription: 'స్వాతి చదవడం కొనసాగించడానికి మీ వివరాలను నమోదు చేయండి.',
    signupTitle: 'మీ స్వాతి ఖాతాను సృష్టించండి',
    signupDescription: 'మీ సభ్యత్వం మరియు సంచికలను ఆస్వాదించడానికి స్వాతిలో చేరండి.',
    forgotTitle: 'పాస్‌వర్డ్ రీసెట్ చేయండి',
    forgotDescription: 'పాస్‌వర్డ్ రీసెట్ చేయడానికి మీ ఇమెయిల్ నమోదు చేయండి.',
    forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?',
    notRegistered: 'ఇంకా నమోదు కాలేదా?',
    alreadyRegistered: 'ఇప్పటికే ఖాతా ఉందా?',
    backToLogin: 'లాగిన్‌కు తిరిగి వెళ్ళండి',
    signup: 'సైన్ అప్',
    name: 'పూర్తి పేరు',
    email: 'ఇమెయిల్ చిరునామా',
    password: 'పాస్‌వర్డ్',
    confirmPassword: 'పాస్‌వర్డ్ నిర్ధారించండి',
    signInButton: 'లాగిన్ చేయండి',
    signingIn: 'లాగిన్ అవుతోంది…',
    signupButton: 'ఖాతా సృష్టించండి',
    sendResetLink: 'రీసెట్ లింక్ పంపండి',
    loginFailed: 'ఇమెయిల్ లేదా పాస్‌వర్డ్ తప్పుగా ఉంది.',
    loginRequestFailed: 'ఇప్పుడు లాగిన్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    passwordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు.',
    unavailable: 'ఖాతా సేవలు ఇంకా అనుసంధానించబడలేదు. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
    passwordHint: 'కనీసం 8 అక్షరాలు ఉపయోగించండి.',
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

function LoginPage() {
  const { language } = useLanguage()
  const text = copy[language]
  const navigate = useNavigate()
  const [mode, setMode] = useState<AccountMode>('login')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    if (mode === 'signup' && formData.get('password') !== formData.get('confirmPassword')) {
      setNotice(text.passwordMismatch)
      return
    }

    if (mode === 'login') {
      const email = String(formData.get('email') ?? '').trim()
      const password = String(formData.get('password') ?? '')
      setIsSubmitting(true)
      setNotice('')

      try {
        const isAuthenticated = await login(email, password)
        if (isAuthenticated) {
          await navigate({ to: '/order-history' })
        } else {
          setNotice(text.loginFailed)
        }
      } catch (error) {
        setNotice(error instanceof Error ? error.message : text.loginRequestFailed)
      } finally {
        setIsSubmitting(false)
      }

      return
    }

    setNotice(text.unavailable)
  }

  function changeMode(nextMode: AccountMode) {
    setMode(nextMode)
    setNotice('')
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
      <div className="mx-auto max-w-md">
        <div className="overflow-hidden rounded-2xl border border-[#e5c9a7] bg-white shadow-xl shadow-stone-900/5">
          <div className="h-1.5 bg-brand-crimson" />
          <div className="p-6 sm:p-9">
            <div className="mb-7 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fff1e5] text-brand-crimson">
                <BookOpen aria-hidden="true" className="h-6 w-6" />
              </span>
              {/* <p className="mt-4 font-telugu text-xs font-bold uppercase tracking-[0.18em] text-brand-crimson">
                {text.title}
              </p> */}
              <h1 className="mt-2 font-telugu text-2xl font-bold text-stone-900">{formTitle}</h1>
              {/* <p className="mt-2 font-telugu text-sm leading-6 text-stone-600">{formDescription}</p> */}
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4">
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

              {mode !== 'forgotPassword' && (
                <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                  <span className="flex items-center justify-between gap-3">
                    {text.password}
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
                      name="password"
                      type="password"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      required
                      minLength={mode === 'signup' ? 8 : undefined}
                      className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-3 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                    />
                  </span>
                </label>
              )}

              {mode === 'signup' && (
                <>
                  <p className="-mt-2 font-telugu text-xs text-stone-500">{text.passwordHint}</p>
                  <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700">
                    {text.confirmPassword}
                    <span className="relative">
                      <LockKeyhole aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        className="h-11 w-full rounded-lg border border-stone-300 bg-stone-50 pl-10 pr-3 text-sm text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                      />
                    </span>
                  </label>
                </>
              )}

              {notice && (
                <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 font-telugu text-sm text-amber-900">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-crimson px-4 font-telugu text-sm font-bold text-white transition-colors hover:bg-brand-darkRed focus:outline-none focus:ring-2 focus:ring-brand-crimson focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {mode === 'login'
                  ? isSubmitting
                    ? text.signingIn
                    : text.signInButton
                  : mode === 'signup'
                    ? text.signupButton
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
