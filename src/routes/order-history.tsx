import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, CheckCircle2, Clock3, PackageOpen, X } from 'lucide-react'
import { useLanguage } from '../lib/language'
import {
  cancelOrder,
  getOrderHistory,
  type OrderHistoryResponse,
  type OrderStatus,
} from '../lib/orderHistoryApi'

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
        description: 'View and manage your Swati subscriptions.',
        order: 'Order',
        orderHeader: 'Order number',
        plan: 'Subscription plan',
        startDate: 'Start date',
        endDate: 'End date',
        status: 'Status',
        actions: 'Actions',
        active: 'Active',
        expired: 'Expired',
        cancelled: 'Cancelled',
        cancel: 'Cancel',
        cancelConfirm: 'Are you sure you want to cancel this subscription?',
        loading: 'Loading your orders…',
        loadError: 'We could not load your order history. Please try again.',
        cancelError: 'Unable to cancel this order. Please try again.',
        emptyTitle: 'No orders yet',
        emptyDescription: 'Your orders will appear here.',
        orderCount: 'orders',
      }
    : {
        title: 'ఆర్డర్ చరిత్ర',
        description: 'మీ స్వాతి సభ్యత్వాలను చూడండి మరియు నిర్వహించండి.',
        order: 'ఆర్డర్',
        orderHeader: 'ఆర్డర్ నంబర్',
        plan: 'సభ్యత్వ ప్లాన్',
        startDate: 'ప్రారంభ తేదీ',
        endDate: 'ముగింపు తేదీ',
        status: 'స్థితి',
        actions: 'చర్యలు',
        active: 'క్రియాశీలం',
        expired: 'గడువు ముగిసింది',
        cancelled: 'రద్దు చేయబడింది',
        cancel: 'రద్దు చేయండి',
        cancelConfirm: 'ఈ ఆర్డర్‌ను రద్దు చేయాలనుకుంటున్నారా?',
        loading: 'మీ ఆర్డర్‌లు లోడ్ అవుతున్నాయి…',
        loadError: 'మీ ఆర్డర్ చరిత్రను లోడ్ చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
        cancelError: 'ఈ ఆర్డర్‌ను రద్దు చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.',
        emptyTitle: 'ఇంకా ఆర్డర్‌లు లేవు',
        emptyDescription: 'మీ ఆర్డర్‌లు ఇక్కడ కనిపిస్తాయి.',
        orderCount: 'ఆర్డర్‌లు',
      }

  const queryClient = useQueryClient()
  const ordersQuery = useQuery<OrderHistoryResponse>({
    queryKey: ['orderHistory'],
    queryFn: ({ signal }) => getOrderHistory(signal),
    retry: false,
  })
  const cancelMutation = useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orderHistory'] }),
  })
  const orders = ordersQuery.data?.orders ?? []

  const statusLabel: Record<OrderStatus, string> = {
    active: copy.active,
    expired: copy.expired,
    cancelled: copy.cancelled,
  }

  const statusStyles: Record<OrderStatus, string> = {
    active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    expired: 'bg-stone-100 text-stone-600 ring-stone-200',
    cancelled: 'bg-rose-50 text-rose-700 ring-rose-200',
  }

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(isEnglish ? 'en-IN' : 'te-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(`${date}T00:00:00`))

  const handleCancel = (orderNumber: string) => {
    if (window.confirm(copy.cancelConfirm)) {
      cancelMutation.mutate(orderNumber)
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col gap-5 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-telugu text-2xl font-bold text-stone-900 sm:text-3xl">
            {copy.title}
          </h1>
          <p className="mt-2 font-telugu text-sm text-stone-600">
            {copy.description}
          </p>
        </div>
        {ordersQuery.isSuccess && (
          <div className="flex flex-col gap-2 sm:items-end">
            <p className="text-sm font-semibold text-stone-800">
              @{ordersQuery.data.username}
            </p>
            {orders.length > 0 && (
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#fff1e5] px-4 py-2 text-sm font-semibold text-brand-crimson">
                <PackageOpen aria-hidden="true" className="h-4 w-4" />
                <span>{orders.length} {copy.orderCount}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {ordersQuery.isLoading && (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center text-sm text-stone-600 shadow-sm">
          {copy.loading}
        </div>
      )}

      {ordersQuery.isError && (
        <div role="alert" className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center text-sm text-rose-800">
          {copy.loadError}
          <button
            type="button"
            className="ml-2 font-bold underline underline-offset-2"
            onClick={() => void ordersQuery.refetch()}
          >
            {isEnglish ? 'Retry' : 'మళ్లీ ప్రయత్నించండి'}
          </button>
        </div>
      )}

      {ordersQuery.isSuccess && orders.length === 0 && (
        <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white px-6 py-10 text-center shadow-sm">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff1e5] text-brand-crimson">
            <PackageOpen aria-hidden="true" className="h-7 w-7" />
          </span>
          <h2 className="mt-4 font-telugu text-lg font-bold text-stone-900">
            {copy.emptyTitle}
          </h2>
          <p className="mt-2 font-telugu text-sm text-stone-600">
            {copy.emptyDescription}
          </p>
        </div>
      )}

      {orders.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="hidden grid-cols-[minmax(11rem,1fr)_minmax(0,1.8fr)_7.5rem_7.5rem_7.5rem_7rem] gap-5 rounded-xl border border-stone-200 bg-stone-100 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-stone-600 lg:grid sm:px-6">
            <div>{copy.orderHeader}</div>
            <div>{copy.plan}</div>
            <div className="flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              {copy.startDate}
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              {copy.endDate}
            </div>
            <div>{copy.status}</div>
            <div>{copy.actions}</div>
          </div>
          {orders.map((order) => (
            <article
              key={order.orderNumber}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="grid gap-5 px-5 py-5 sm:px-6 md:grid-cols-2 lg:grid-cols-[minmax(11rem,1fr)_minmax(0,1.8fr)_7.5rem_7.5rem_7.5rem_7rem] lg:items-center">
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 lg:hidden">
                      {copy.order}
                    </p>
                    <p className="mt-1 font-semibold tracking-wide text-stone-900">
                      #{order.orderNumber}
                    </p>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="font-telugu text-xs font-medium text-stone-500 lg:hidden">
                    {copy.plan}
                  </p>
                  <p className="mt-1 font-telugu font-semibold text-stone-900">
                    {order.subscriptionPlan}
                  </p>
                </div>
                <DateDetail
                  label={copy.startDate}
                  date={formatDate(order.startDate)}
                />
                <DateDetail
                  label={copy.endDate}
                  date={formatDate(order.endDate)}
                />
                <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[order.status]}`}>
                  {order.status === 'active' ? (
                    <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : order.status === 'expired' ? (
                    <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  {statusLabel[order.status]}
                </span>
                <button
                  type="button"
                  aria-label={copy.cancel}
                  title={copy.cancel}
                  disabled={order.status !== 'active' || cancelMutation.isPending}
                  onClick={() => handleCancel(order.orderNumber)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-rose-200 px-2 py-2 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                  {copy.cancel}
                </button>
              </div>
            </article>
          ))}
          {cancelMutation.isError && (
            <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {copy.cancelError}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function DateDetail({ label, date }: { label: string; date: string }) {
  return (
    <div>
      <p className="font-telugu text-xs font-medium text-stone-500 lg:hidden">{label}</p>
      <p className="mt-1 text-sm font-semibold text-stone-800">{date}</p>
    </div>
  )
}
