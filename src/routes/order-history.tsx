import { createFileRoute, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '../lib/language'
import {
  cancelSubscriberSubscription,
  getSubscriberSubscriptionPlans,
} from '../lib/subscriptionApi'
import {
  getSubscriberSession,
  type SubscriberSession,
} from '../lib/subscriberSession'

type SubscriberSubscriptionPlan = {
  orderNo: string
  planName: string
  price: string | number | null
  priceSymbol: string | null
  startDate: string
  subscriptionStatus: string
  expiryDate: string
}

export const Route = createFileRoute('/order-history')({
  head: () => ({
    meta: [
      { title: 'Order History — Swati Publications' },
      { name: 'description', content: 'View your Swati Publications orders.' },
    ],
  }),
  component: OrderHistoryPage,
})

function OrderHistoryPage() {
  const { language } = useLanguage()
  const isEnglish = language === 'en'
  const copy = isEnglish
    ? {
        title: 'Order history',
        description: 'View your Swati subscription details.',
        orderHeader: 'Order number',
        plan: 'Subscription plan',
        price: 'Price',
        startDate: 'Start date',
        expiryDate: 'Expiry date',
        loading: 'Loading your subscription…',
        loadError: 'We could not load your order history. Please try again.',
        signInRequired: 'Sign in to view your subscription details.',
        noPlans: "You don't have any orders yet.",
        signIn: 'Sign in',
        retry: 'Retry',
        actions: 'Actions',
        cancel: 'Cancel',
        cancelling: 'Cancelling…',
        cancelConfirm: 'Are you sure you want to cancel this subscription?',
        cancelSuccess: 'Cancellation request submitted.',
        cancelError: 'Unable to cancel this subscription. Please try again.',
      }
    : {
        title: 'ఆర్డర్ చరిత్ర',
        description: 'మీ స్వాతి సభ్యత్వ వివరాలను చూడండి.',
        orderHeader: 'ఆర్డర్ నంబర్',
        plan: 'సభ్యత్వ ప్లాన్',
        price: 'ధర',
        startDate: 'ప్రారంభ తేదీ',
        expiryDate: 'ముగింపు తేదీ',
        loading: 'మీ సభ్యత్వం లోడ్ అవుతోంది…',
        loadError: 'మీ ఆర్డర్ చరిత్రను లోడ్ చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
        signInRequired: 'మీ సభ్యత్వ వివరాలను చూడటానికి లాగిన్ చేయండి.',
        noPlans: 'మీ ఖాతాలో ఇంకా ఆర్డర్లు లేవు.',
        signIn: 'లాగిన్ చేయండి',
        retry: 'మళ్లీ ప్రయత్నించండి',
        actions: 'చర్యలు',
        cancel: 'రద్దు చేయండి',
        cancelling: 'రద్దు చేస్తోంది…',
        cancelConfirm: 'ఈ సభ్యత్వాన్ని రద్దు చేయాలనుకుంటున్నారా?',
        cancelSuccess: 'రద్దు అభ్యర్థన పంపబడింది.',
        cancelError: 'ఈ సభ్యత్వాన్ని రద్దు చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
      }

  const queryClient = useQueryClient()
  const [cancelMessage, setCancelMessage] = useState('')
  const { data: subscriberSession } = useQuery<SubscriberSession | null>({
    queryKey: ['subscriberSession'],
    queryFn: getSubscriberSession,
    initialData: getSubscriberSession,
    enabled: false,
  })
  const planQuery = useQuery<SubscriberSubscriptionPlan[]>({
    queryKey: ['subscriberSubscriptionPlan', subscriberSession?.subscriber_id],
    queryFn: ({ signal }) => {
      if (!subscriberSession) {
        throw new Error('A subscriber must be signed in to view subscription details.')
      }
      return getSubscriberSubscriptionPlans(subscriberSession.subscriber_id, { signal })
    },
    enabled: subscriberSession?.subscriber_id != null,
    retry: false,
  })
  const cancelMutation = useMutation({
    mutationFn: cancelSubscriberSubscription,
    onSuccess: async () => {
      setCancelMessage(copy.cancelSuccess)
      await queryClient.invalidateQueries({
        queryKey: ['subscriberSubscriptionPlan', subscriberSession?.subscriber_id],
      })
    },
  })
  const isNoActivePlanError =
    planQuery.error instanceof Error &&
    planQuery.error.message.toLowerCase().includes('no active subscription plans found')

  const formatDate = (dateValue: string) => {
    const date = new Date(dateValue)
    if (Number.isNaN(date.getTime())) return dateValue
    return new Intl.DateTimeFormat(isEnglish ? 'en-IN' : 'te-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date)
  }

  const formatPrice = (price: string | number | null) => {
    if (price === null || price === '') return '—'
    const amount = Number(price)
    return Number.isFinite(amount)
      ? new Intl.NumberFormat(isEnglish ? 'en-IN' : 'te-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(amount)
      : String(price)
  }

  function canCancelSubscription(startDate: string, subscriptionStatus: string) {
    const startTime = new Date(startDate).getTime()
    if (
      !Number.isFinite(startTime) ||
      subscriptionStatus.trim().toLowerCase() !== 'active'
    ) {
      return false
    }

    const cancellationDeadline = new Date(startTime)
    cancellationDeadline.setDate(cancellationDeadline.getDate() + 1)
    cancellationDeadline.setHours(23, 59, 59, 999)

    const now = Date.now()
    return now >= startTime && now <= cancellationDeadline.getTime()
  }

  function handleCancel(
    subscriptionId: string,
    startDate: string,
    subscriptionStatus: string,
  ) {
    if (
      !canCancelSubscription(startDate, subscriptionStatus) ||
      !window.confirm(copy.cancelConfirm)
    ) return
    setCancelMessage('')
    cancelMutation.mutate(subscriptionId)
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-6 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-5 border-b border-stone-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-telugu text-2xl font-bold text-stone-900 sm:text-3xl">
            {copy.title}
          </h1>
          <p className="mt-2 font-telugu text-sm text-stone-600">
            {copy.description}
          </p>
        </div>
        {subscriberSession && (
          <p className="text-sm font-semibold text-stone-900">
            {subscriberSession.subscriber_name}
          </p>
        )}
      </div>

      {!subscriberSession && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white px-6 py-10 text-center shadow-sm">
          <p className="text-sm text-stone-600">{copy.signInRequired}</p>
          <Link
            to="/login"
            className="mt-4 inline-flex rounded-md bg-brand-crimson px-4 py-2 text-sm font-semibold text-white hover:bg-brand-darkRed"
          >
            {copy.signIn}
          </Link>
        </div>
      )}

      {cancelMessage && (
        <p role="status" className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {cancelMessage}
        </p>
      )}

      {cancelMutation.isError && (
        <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {cancelMutation.error instanceof Error
            ? cancelMutation.error.message
            : copy.cancelError}
        </p>
      )}

      {planQuery.isLoading && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center text-sm text-stone-600 shadow-sm">
          {copy.loading}
        </div>
      )}

      {planQuery.isError && !isNoActivePlanError && (
        <div role="alert" className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center text-sm text-rose-800">
          {planQuery.error instanceof Error ? planQuery.error.message : copy.loadError}
          <button
            type="button"
            className="ml-2 font-bold underline underline-offset-2"
            onClick={() => void planQuery.refetch()}
          >
            {copy.retry}
          </button>
        </div>
      )}

      {(isNoActivePlanError || (planQuery.isSuccess && planQuery.data.length === 0)) && (
        <p role="status" className="mt-8 rounded-2xl border border-stone-200 bg-white px-6 py-8 text-center text-sm text-stone-600">
          {copy.noPlans}
        </p>
      )}

      {planQuery.isSuccess && planQuery.data.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead className="bg-stone-100 text-xs font-semibold uppercase tracking-wide text-stone-600">
              <tr>
                <th scope="col" className="px-5 py-3">{copy.orderHeader}</th>
                <th scope="col" className="px-5 py-3">{copy.plan}</th>
                <th scope="col" className="px-5 py-3">{copy.price}</th>
                <th scope="col" className="px-5 py-3">{copy.startDate}</th>
                <th scope="col" className="px-5 py-3">{copy.expiryDate}</th>
                <th scope="col" className="px-5 py-3">{copy.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-sm text-stone-800">
              {planQuery.data.map((plan) => (
                <tr key={plan.orderNo} className="transition-colors hover:bg-stone-50">
                  <td className="px-5 py-4 font-semibold">#{plan.orderNo}</td>
                  <td className="px-5 py-4 font-telugu font-semibold">{plan.planName}</td>
                  <td className="px-5 py-4">{plan.priceSymbol}</td>
                  <td className="px-5 py-4">{formatDate(plan.startDate)}</td>
                  <td className="px-5 py-4">{formatDate(plan.expiryDate)}</td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      aria-label={`${copy.cancel} ${plan.orderNo}`}
                      disabled={!canCancelSubscription(plan.startDate, plan.subscriptionStatus) || cancelMutation.isPending}
                      onClick={() => handleCancel(plan.orderNo, plan.startDate, plan.subscriptionStatus)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                      {cancelMutation.isPending ? copy.cancelling : copy.cancel}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
