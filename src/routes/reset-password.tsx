import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useLanguage } from '../lib/language'
import { resetSubscriberPassword } from '../lib/subscriptionApi'

const copy = {
  en: {
    title: 'Set a new password',
    description: 'Choose a new password for your account.',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    passwordMismatch: 'The passwords do not match.',
    passwordTooShort: 'Use at least 8 characters.',
    submit: 'Update password',
    submitting: 'Updating…',
    success: 'Password updated successfully.',
    requestFailed: 'Unable to update your password right now. Please try again.',
    missingToken: 'This password reset link is invalid or has expired.',
    backToLogin: 'Back to login',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
  te: {
    title: 'కొత్త పాస్‌వర్డ్ సెట్ చేయండి',
    description: 'మీ ఖాతా కోసం కొత్త పాస్‌వర్డ్‌ను ఎంచుకోండి.',
    newPassword: 'కొత్త పాస్‌వర్డ్',
    confirmPassword: 'పాస్‌వర్డ్ నిర్ధారించండి',
    passwordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు.',
    passwordTooShort: 'కనీసం 8 అక్షరాలు ఉపయోగించండి.',
    submit: 'పాస్‌వర్డ్ అప్‌డేట్ చేయండి',
    submitting: 'అప్‌డేట్ అవుతోంది…',
    success: 'పాస్‌వర్డ్ విజయవంతంగా అప్‌డేట్ చేయబడింది.',
    requestFailed: 'ఇప్పుడు పాస్‌వర్డ్‌ను అప్‌డేట్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    missingToken: 'ఈ పాస్‌వర్డ్ రీసెట్ లింక్ చెల్లదు లేదా గడువు ముగిసింది.',
    backToLogin: 'లాగిన్‌కు తిరిగి వెళ్ళండి',
    showPassword: 'పాస్‌వర్డ్ చూపించు',
    hidePassword: 'పాస్‌వర్డ్ దాచు',
  },
} as const

export const Route = createFileRoute('/reset-password')({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === 'string' ? search.token : '',
  }),
  head: () => ({
    meta: [
      { title: 'Reset Password — Swathi Publications' },
      { name: 'description', content: 'Set a new password for your Swathi account.' },
    ],
  }),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token } = Route.useSearch()
  const { language } = useLanguage()
  const text = copy[language]
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!token.trim()) {
      setNotice(text.missingToken)
      return
    }

    const formData = new FormData(form)
    const newPassword = String(formData.get('newPassword') ?? '')
    const confirmPassword = String(formData.get('confirmPassword') ?? '')
    if (newPassword.length < 8) {
      setNotice(text.passwordTooShort)
      return
    }
    if (newPassword !== confirmPassword) {
      setNotice(text.passwordMismatch)
      return
    }

    setIsSubmitting(true)
    setIsSuccess(false)
    setNotice('')
    try {
      const result = await resetSubscriberPassword({ token, newPassword, confirmPassword })
      setNotice(result.message || text.success)
      setIsSuccess(true)
      form.reset()
    } catch (error) {
      setNotice(error instanceof Error ? error.message : text.requestFailed)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="relative overflow-hidden px-4 py-10 sm:px-6 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-[#fff1e5] to-transparent" />
      <div className="mx-auto max-w-md">
        <div className="overflow-hidden rounded-2xl border border-[#e5c9a7] bg-white shadow-xl shadow-stone-900/5">
          <div className="h-1.5 bg-brand-crimson" />
          <div className="p-6 sm:p-9">
            <div className="mb-7 text-center">
              <h1 className="font-telugu text-2xl font-bold text-stone-900">{text.title}</h1>
              <p className="mt-2 font-telugu text-sm leading-6 text-stone-600">{text.description}</p>
            </div>

            {token.trim() ? (
              <form onSubmit={handleSubmit} autoComplete="off" className="grid gap-4">
                <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700" htmlFor="newPassword">
                  {text.newPassword}
                  <span className="relative">
                    <LockKeyhole aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      id="newPassword"
                      name="newPassword"
                      type={isPasswordVisible ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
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
                </label>

                <label className="grid gap-1.5 font-telugu text-sm font-medium text-stone-700" htmlFor="confirmPassword">
                  {text.confirmPassword}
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
                </label>

                {notice && (
                  <p
                    role="status"
                    className={`rounded-lg border p-3 font-telugu text-sm ${
                      isSuccess
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    {notice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || isSuccess}
                  className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-crimson px-4 font-telugu text-sm font-bold text-white transition-colors hover:bg-brand-darkRed focus:outline-none focus:ring-2 focus:ring-brand-crimson focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? text.submitting : text.submit}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 font-telugu text-sm text-amber-900">
                {text.missingToken}
              </p>
            )}

            <div className="mt-6 border-t border-stone-100 pt-5 text-center">
              <Link to="/login" className="font-telugu text-sm font-bold text-brand-crimson hover:underline">
                {text.backToLogin}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
