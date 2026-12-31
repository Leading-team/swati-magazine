import { createFileRoute, useLocation, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Check, Loader2, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useEffect, useState, type FormEvent, type SyntheticEvent } from 'react'
import noImage from '../assets/noimage.png'
import { useLanguage } from '../lib/language'
import { isCancellationError } from '../lib/errors'
import {
  createSubscriptionCheckout,
  getSubscriptionCountries,
  getSubscriptionLanguages,
  getSubscriptionOffers,
} from '../lib/subscriptionApi'

type SubscriptionPlan = {
  PlanPriceId: string | number
  PlanName: string
  Price: string | number
  Courier_Price?: string | number | null
  International_Price?: string | number | null
}

type SubscriptionOffer = {
  Title: string
  Image: string
  Plans?: SubscriptionPlan[]
}

type ThirdPanelSnapshot = {
  offer: SubscriptionOffer
  country: SubscriptionCountry
}

type SubscriptionCountry = {
  active: boolean
  country_id: string | number
  countrycode?: string
  symbol?: string
  currency?: string
}

type SubscriptionLanguage = {
  active: boolean
  language_id: string | number
  code: string
  description: string
}

type SelectedOffer = {
  offer: SubscriptionOffer
  plan: SubscriptionPlan
  languageCode?: string
  offerIndex: number
  countryId: string
}

type CheckoutField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'address'
  | 'city'
  | 'state'
  | 'postalCode'

type CheckoutValidationError = 'required' | 'invalid'

type PaymentResult = {
  success: boolean
  message: string
  orderId: string
  trackingId: string
  amount: string
  paymentMode: string
}

export const Route = createFileRoute('/subscription')({
  component: SubscriptionPage,
})

const pageCopy = {
  te: {
    title: 'మీ సభ్యత్వాన్ని ఎంచుకోండి',
    description: 'వారపత్రిక, మాసపత్రిక డిజిటల్ సంచికలు మరియు ప్రత్యేక కథనాలను చదవడానికి మీకు సరైన ప్లాన్‌ను ఎంచుకోండి.',
    language: 'భాష',
    country: 'దేశం',
    languagesUnavailable: 'సభ్యత్వాల కోసం ప్రస్తుతం క్రియాశీల భాషలు అందుబాటులో లేవు.',
    loading: 'సభ్యత్వ ప్లాన్‌లు లోడ్ అవుతున్నాయి…',
    plansHeading: 'మీ పఠనానికి సరైన ప్లాన్',
    choosePrompt: 'మీకు నచ్చినది ఎంచుకోండి',
    noPlans: 'ప్రస్తుతం సభ్యత్వ ప్లాన్‌లు అందుబాటులో లేవు.',
    weekly: 'వారపత్రిక సంచిక',
    monthly: 'మాసపత్రిక సంచిక',
    allAccess: 'పూర్తి ప్రవేశం',
    term: 'చందా పథకం',
    bestValue: 'ఉత్తమ ప్రణాళిక',
    features: [
      'స్వాతి డిజిటల్ సంచికలకు పూర్తి ప్రవేశం',
      'ధారావాహికలు, నవలల భాండాగారానికి ప్రవేశం',
      'స్వాతి ఒరిజినల్స్, ప్రత్యేక ఎంపికలకు ప్రవేశం',
      'పరికరాల మధ్య పఠన సమకాలీకరణ',
    ],
    subscribe: 'సభ్యత్వం పొందండి',
    faqTitle: 'తరచుగా అడిగే ప్రశ్నలు',
    faqs: [
      ['ఎప్పుడైనా సభ్యత్వాన్ని రద్దు చేయవచ్చా?', 'అవును. మీ ఖాతా నుంచి సభ్యత్వాన్ని నిర్వహించండి. ఎలాంటి రుసుము లేకుండా ఎప్పుడైనా రద్దు చేయవచ్చు.'],
      ['ఏ చెల్లింపు పద్ధతులు అందుబాటులో ఉన్నాయి?', 'UPI, GPay, Paytm, ప్రధాన క్రెడిట్/డెబిట్ కార్డులు, నెట్ బ్యాంకింగ్ ద్వారా చెల్లించవచ్చు.'],
      ['డిజిటల్ సంచికలను ఎలా చదవాలి?', 'మా వెబ్‌సైట్‌లోని డిజిటల్ రీడర్‌లో మీ సంచికలను వెంటనే చదవవచ్చు.'],
      ['తర్వాత ప్లాన్‌ను మార్చుకోవచ్చా?', 'అవును. మీ సభ్యత్వాన్ని తర్వాత అప్‌గ్రేడ్ లేదా డౌన్‌గ్రేడ్ చేసుకోవచ్చు.'],
    ],
    checkoutEyebrow: 'సురక్షిత చెల్లింపు',
    checkoutTitle: 'మీ ఆర్డర్',
    deliveryAddress: 'డెలివరీ చిరునామా',
    addressPrompt: 'మీ సభ్యత్వాన్ని ఎక్కడికి పంపాలి?',
    deliveryMethod: 'డెలివరీ విధానం',
    post: 'పోస్ట్',
    fastCourier: 'ఫాస్ట్ కొరియర్',
    airParcel: 'ఎయిర్ మెయిల్',
    orderSummary: 'ఆర్డర్ వివరాలు',
    subscriptionPlan: 'సభ్యత్వ ప్లాన్',
    deliveryTo: 'డెలివరీ చిరునామా:',
    total: 'మొత్తం',
    inclusiveCharges: 'అన్ని పన్నులు మరియు డెలివరీ ఛార్జీలు కలిపి ఉన్నాయి',
    amountToPay: 'చెల్లించాల్సిన మొత్తం',
    paySecurely: 'సురక్షితంగా చెల్లించండి',
    backToPlans: 'ప్లాన్‌లకు తిరిగి వెళ్ళండి',
    cartStep: 'కార్ట్',
    addressStep: 'చిరునామా',
    paymentStep: 'చెల్లింపు',
    name: 'పూర్తి పేరు',
    email: 'ఇమెయిల్ చిరునామా',
    phone: 'ఫోన్ నంబర్',
    address: 'చిరునామా',
    city: 'నగరం',
    state: 'రాష్ట్రం / ప్రావిన్స్',
    postalCode: 'పిన్ కోడ్',
    checkoutCountry: 'దేశం',
    startingPayment: 'చెల్లింపు ప్రారంభమవుతోంది…',
    securePayment: 'మీ చెల్లింపును CCAvenue సురక్షితంగా నిర్వహిస్తుంది.',
    paymentSuccess: 'చెల్లింపు విజయవంతమైంది',
    paymentFailure: 'చెల్లింపు విఫలమైంది',
    orderConfirmed: 'మీ ఆర్డర్',
    confirmed: 'నిర్ధారించబడింది.',
    paymentSuccessFallback: 'మీ చెల్లింపు విజయవంతంగా పూర్తయింది.',
    paymentFailureFallback: 'మీ చెల్లింపు పూర్తి కాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
    orderIdLabel: 'ఆర్డర్ ID',
    trackingIdLabel: 'ట్రాకింగ్ ID',
    amountLabel: 'మొత్తం',
    paymentModeLabel: 'చెల్లింపు విధానం',
    close: 'మూసివేయండి',
    countriesUnavailable: 'సభ్యత్వాల కోసం ప్రస్తుతం క్రియాశీల దేశాలు అందుబాటులో లేవు.',
    fullNameRequired: 'పూర్తి పేరు నమోదు చేయండి.',
    fullNameInvalid: 'పేరును 2 నుండి 150 అక్షరాల మధ్య నమోదు చేయండి.',
    emailRequired: 'ఇమెయిల్ చిరునామా నమోదు చేయండి.',
    emailInvalid: 'సరైన ఇమెయిల్ చిరునామా నమోదు చేయండి.',
    phoneRequired: 'ఫోన్ నంబర్ నమోదు చేయండి.',
    phoneInvalid: '7 నుండి 15 అంకెల సరైన ఫోన్ నంబర్ నమోదు చేయండి.',
    addressRequired: 'డెలివరీ చిరునామా నమోదు చేయండి.',
    cityRequired: 'నగరం నమోదు చేయండి.',
    stateRequired: 'రాష్ట్రం / ప్రావిన్స్ నమోదు చేయండి.',
    postalCodeRequired: 'పిన్ కోడ్ నమోదు చేయండి.',
    pricingUnavailable: 'ఈ ప్లాన్ ధర అందుబాటులో లేదు. దయచేసి మరో ప్లాన్ ఎంచుకోండి.',
    paymentStartFailed: 'చెల్లింపును ప్రారంభించలేకపోయాము.',
    checkoutProgress: 'చెల్లింపు దశలు',
    plansLabel: 'సభ్యత్వ ప్లాన్‌లు',
  },
  en: {
    title: 'Choose your subscription',
    description: 'Choose the plan that suits you to read weekly and monthly editions and exclusive stories.',
    language: 'Language',
    country: 'Country',
    languagesUnavailable: 'No active languages are currently available for subscriptions.',
    loading: 'Loading subscription plans…',
    plansHeading: 'The right plan for your reading',
    choosePrompt: 'Choose the plan you love',
    noPlans: 'No subscription plans are currently available.',
    weekly: 'Weekly edition',
    monthly: 'Monthly edition',
    allAccess: 'Complete access',
    term: 'Subscription period',
    bestValue: 'Best plan',
    features: [
      'Full access to Swati digital editions',
      'Access to serials and novel archives',
      'Exclusive access to Swati Originals and special selections',
      'Reading sync across your devices',
    ],
    subscribe: 'Subscribe now',
    faqTitle: 'Frequently asked questions',
    faqs: [
      ['Can I cancel anytime?', 'Yes. Manage your subscription from your account and cancel anytime without a fee.'],
      ['Which payment methods are supported?', 'Pay with UPI, GPay, Paytm, major credit and debit cards, or net banking.'],
      ['How do I read digital editions?', 'Read your editions instantly using the digital reader on our website.'],
      ['Can I change plans later?', 'Yes. You can upgrade or downgrade your subscription later.'],
    ],
    checkoutEyebrow: 'Secure payment',
    checkoutTitle: 'Your cart',
    deliveryAddress: 'Delivery address',
    addressPrompt: 'Where should we deliver your subscription?',
    deliveryMethod: 'Delivery method',
    post: 'Post',
    fastCourier: 'Fast Courier',
    airParcel: 'Air Mail',
    orderSummary: 'Order summary',
    subscriptionPlan: 'Subscription plan',
    deliveryTo: 'Delivery to',
    total: 'Total',
    inclusiveCharges: 'Inclusive of all taxes and delivery charges',
    amountToPay: 'Amount to be paid',
    paySecurely: 'Pay securely',
    backToPlans: 'Back to plans',
    cartStep: 'Cart',
    addressStep: 'Address',
    paymentStep: 'Payment',
    name: 'Full name',
    email: 'Email address',
    phone: 'Phone number',
    address: 'Address',
    city: 'City',
    state: 'State',
    postalCode: 'Postal code',
    checkoutCountry: 'Country',
    startingPayment: 'Starting payment…',
    securePayment: 'Your payment is securely handled by CCAvenue.',
    paymentSuccess: 'Payment successful',
    paymentFailure: 'Payment failed',
    orderConfirmed: 'Your order',
    confirmed: 'has been confirmed.',
    paymentSuccessFallback: 'Your payment was completed successfully.',
    paymentFailureFallback: 'Your payment could not be completed. Please try again.',
    orderIdLabel: 'Order ID',
    trackingIdLabel: 'Tracking ID',
    amountLabel: 'Amount',
    paymentModeLabel: 'Payment method',
    close: 'Close',
    countriesUnavailable: 'No active countries are available for subscriptions.',
    fullNameRequired: 'Enter your full name.',
    fullNameInvalid: 'Enter a name between 2 and 150 characters.',
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    phoneRequired: 'Enter your phone number.',
    phoneInvalid: 'Enter a valid phone number with 7–15 digits.',
    addressRequired: 'Enter your delivery address.',
    cityRequired: 'Enter your city.',
    stateRequired: 'Enter your state or province.',
    postalCodeRequired: 'Enter your postal code.',
    pricingUnavailable: 'Pricing is unavailable for this plan. Please choose another plan.',
    paymentStartFailed: 'Unable to start the payment.',
    checkoutProgress: 'Checkout progress',
    plansLabel: 'Subscription plans',
  },
}

const subscriptionPanels = [
  {
    title: 'స్వాతి వారపత్రిక',
    englishTitle: 'Swati Weekly',
    label: 'వారపత్రిక',
    englishLabel: 'Weekly',
    features: [
      {
        telugu: 'వారానికోసారి మీ ముంగిట స్వాతి',
        english: 'Swati at your doorstep once a week',
      },
      {
        telugu: 'రాజకీయాలు, ఆరోగ్యం, సినిమా, సమకాలీన విశేషాలు',
        english: 'Politics, health, cinema, and contemporary features',
      },
      {
        telugu: 'ఆసక్తికర కథలు, కబుర్లు, జీవితానికి దగ్గరైన విషయాలు',
        english: 'Interesting stories, news, and life-related topics',
      },
      {
        telugu: 'ప్రతి వారం కొత్త విషయాలతో మీకు తోడుగా',
        english: 'A weekly companion bringing you fresh topics every week',
      },
    ],
  },
  {
    title: 'స్వాతి మాసపత్రిక',
    englishTitle: 'Swati Monthly',
    label: 'మాసపత్రిక',
    englishLabel: 'Monthly',
    features: [
      {
        telugu: 'నెలకోసారి మీ ముంగిట సాహితీ పరిమళం',
        english: 'The fragrance of literature at your doorstep once a month',
      },
      {
        telugu: 'మనసును కట్టిపడేసే నవలలు, కథలు',
        english: 'Captivating novels and stories',
      },
      {
        telugu: 'తెలుగు సాహిత్యపు అపురూపమైన అనుభూతులు',
        english: 'Unique experiences from Telugu literature',
      },
      {
        telugu: 'పఠనాన్ని ప్రేమించే మనసులకు అక్షరాల విందు',
        english: 'A feast of letters for minds that love reading',
      },
    ],
  },
  {
    title: 'స్వాతి ప్రత్యేక సంచికలు',
    englishTitle: 'Swati Special Issues',
    label: 'ప్రత్యేక సంచికలు',
    englishLabel: 'Special Issues',
    features: [
      {
        telugu: 'సంపాదకుని అనుభవాలు, ఆలోచనల అక్షరరూపాలు',
        english: "The editor’s experiences and thoughts expressed in writing",
      },
      {
        telugu: 'అపురూపమైన రచనల అరుదైన సంకలనాలు',
        english: 'Rare collections of exceptional literary works',
      },
      {
        telugu: 'జీవితాన్ని ఆవిష్కరించే కథలు, భావాలు',
        english: 'Stories and ideas that explore life',
      },
      {
        telugu: 'చదివి దాచుకోవాల్సిన.. పదిలపరచుకోవాల్సిన పుస్తకాలు',
        english: 'Books worth reading and keeping, worth preserving forever',
      },
    ],
  },
] as const

function validateCheckoutField(
  field: CheckoutField,
  value: string,
): CheckoutValidationError | undefined {
  const trimmedValue = value.trim()
  if (!trimmedValue) return 'required'

  switch (field) {
    case 'fullName':
      return trimmedValue.length >= 2 && trimmedValue.length <= 150 ? undefined : 'invalid'
    case 'email':
      return trimmedValue.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)
        ? undefined
        : 'invalid'
    case 'phone': {
      const digits = trimmedValue.replace(/\D/g, '')
      return /^\+?[\d\s().-]+$/.test(trimmedValue) &&
        digits.length >= 7 &&
        digits.length <= 15
        ? undefined
        : 'invalid'
    }
    case 'address':
    case 'city':
    case 'state':
    case 'postalCode':
      return undefined
  }
}

function getCheckoutFieldMessage(
  field: CheckoutField,
  error: CheckoutValidationError,
  copy: (typeof pageCopy)[keyof typeof pageCopy],
) {
  const messages: Record<CheckoutField, Record<CheckoutValidationError, string>> = {
    fullName: {
      required: copy.fullNameRequired,
      invalid: copy.fullNameInvalid,
    },
    email: {
      required: copy.emailRequired,
      invalid: copy.emailInvalid,
    },
    phone: {
      required: copy.phoneRequired,
      invalid: copy.phoneInvalid,
    },
    address: {
      required: copy.addressRequired,
      invalid: copy.addressRequired,
    },
    city: {
      required: copy.cityRequired,
      invalid: copy.cityRequired,
    },
    state: {
      required: copy.stateRequired,
      invalid: copy.stateRequired,
    },
    postalCode: {
      required: copy.postalCodeRequired,
      invalid: copy.postalCodeRequired,
    },
  }

  return messages[field][error]
}

function formatPrice(amount: number, country?: SubscriptionCountry) {
  if (!country) return ''
  return `${country.symbol || country.currency}${new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(amount)}`
}

function getCountryName(code?: string) {
  const regionCode = code?.trim().toUpperCase() === 'IND' ? 'IN' : code?.trim()
  if (!regionCode) return 'Country'

  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(regionCode) || regionCode
  } catch {
    return regionCode
  }
}

function getPlanEdition(title: string): 'weekly' | 'monthly' | undefined {
  const normalized = title.toLowerCase()
  if (normalized.includes('weekly')) return 'weekly'
  if (normalized.includes('monthly')) return 'monthly'
  return undefined
}

function getLocalizedOfferTitle(title: string, copy: { weekly: string; monthly: string }) {
  const normalized = title.toLowerCase()
  if (normalized.includes('weekly') || title.includes('వారపత్రిక')) return copy.weekly
  if (normalized.includes('monthly') || title.includes('మాసపత్రిక')) return copy.monthly
  return title
}

function handleOfferImageError(event: SyntheticEvent<HTMLImageElement>) {
  event.currentTarget.onerror = null
  event.currentTarget.src = noImage
}

function SubscriptionPage() {
  const { language } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate({ from: Route.fullPath })
  const [countryId, setCountryId] = useState('')
  const [selectedTerms, setSelectedTerms] = useState<Record<number, string>>({})
  const [thirdPanelSnapshots, setThirdPanelSnapshots] = useState<
    Record<string, ThirdPanelSnapshot>
  >({})
  const [selectedLanguageCode, setSelectedLanguageCode] = useState('en')
  const [selectedOffer, setSelectedOffer] = useState<SelectedOffer | null>(null)
  const [deliveryMethod, setDeliveryMethod] = useState<'post' | 'fastCourier'>('post')
  const [isCheckingOut, setIsCheckingOut] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [checkoutFieldErrors, setCheckoutFieldErrors] = useState<
    Partial<Record<CheckoutField, string>>
  >({})
  const [paymentResult, setPaymentResult] = useState<PaymentResult | null>(null)
  const copy = pageCopy[language]
  const popupCopy = pageCopy.en

  useEffect(() => {
    setCheckoutFieldErrors({})
  }, [language])

  useEffect(() => {
    const callbackParams = [
      'order_id',
      'order_status',
      'tracking_id',
      'bank_ref_no',
      'amount',
      'payment_mode',
      'failure_message',
      'status_message',
    ]
    const params = new URLSearchParams(window.location.search)
    if (!callbackParams.some((key) => params.has(key))) return

    const orderStatus = params.get('order_status')?.trim()
    const statusMessage = params.get('status_message')?.trim() || ''
    const success = orderStatus
      ? orderStatus.toLowerCase() === 'success'
      : /successful/i.test(statusMessage)

    setPaymentResult({
      success,
      message: success
        ? pageCopy.en.paymentSuccessFallback
        : pageCopy.en.paymentFailureFallback,
      orderId: params.get('order_id')?.trim() || '',
      trackingId: params.get('tracking_id')?.trim() || '',
      amount: params.get('amount')?.trim() || '',
      paymentMode: params.get('payment_mode')?.trim() || '',
    })

    void navigate({
      search: (current: Record<string, unknown>) => {
        const remaining = { ...current }
        callbackParams.forEach((key) => {
          delete remaining[key]
        })
        return remaining
      },
      replace: true,
    })
  }, [location.searchStr, navigate])

  const countriesQuery = useQuery<SubscriptionCountry[]>({
    queryKey: ['subscriptionCountries'],
    queryFn: ({ signal }) => getSubscriptionCountries({ signal }),
    retry: false,
    staleTime: 30 * 60 * 1000,
  })
  const languagesQuery = useQuery<SubscriptionLanguage[]>({
    queryKey: ['subscriptionLanguages'],
    queryFn: ({ signal }) => getSubscriptionLanguages({ signal }),
    retry: false,
    staleTime: 30 * 60 * 1000,
  })

  const countries = (countriesQuery.data || []).filter((country) => country.active)
  const offerLanguages = (languagesQuery.data || []).filter((item) => item.active)
  const country =
    countries.find((item) => String(item.country_id) === countryId) ||
    countries.find((item) => item.countrycode?.trim().toUpperCase() === 'IND') ||
    countries[0]
  const isIndia = ['IN', 'IND'].includes(country?.countrycode?.trim().toUpperCase() || '')
  const selectedLanguage =
    offerLanguages.find((item) => item.code === selectedLanguageCode) ||
    offerLanguages.find((item) => item.code === 'en') ||
    offerLanguages[0]
  const headerLanguage = offerLanguages.find(
    (item) => item.code.trim().toLowerCase() === language,
  )
  const offersQuery = useQuery<SubscriptionOffer[]>({
    queryKey: ['subscriptionOffers', country?.country_id, headerLanguage?.language_id],
    queryFn: ({ signal }) => {
      if (country?.country_id == null || headerLanguage?.language_id == null) {
        throw new Error('A country and language must be selected to load subscription plans.')
      }
      return getSubscriptionOffers({
        countryId: country.country_id,
        languageId: headerLanguage.language_id,
        signal,
      })
    },
    enabled: country?.country_id != null && headerLanguage?.language_id != null,
    placeholderData: (previousOffers) => previousOffers,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
  const offers = offersQuery.data || []
  const loading = offersQuery.isLoading || countriesQuery.isLoading || languagesQuery.isLoading
  const pageError = offersQuery.error || countriesQuery.error || languagesQuery.error
  const isCheckoutPricePending = Boolean(
    selectedOffer &&
      country &&
      selectedOffer.countryId !== String(country.country_id),
  )
  const selectedDeliveryPrice = selectedOffer
    ? Number(
        !isIndia
          ? selectedOffer.plan.International_Price
          : deliveryMethod === 'fastCourier'
            ? selectedOffer.plan.Courier_Price
            : selectedOffer.plan.Price,
      )
    : 0
  const hasValidDeliveryPrice =
    Number.isFinite(selectedDeliveryPrice) && selectedDeliveryPrice > 0
  const checkoutAmount = hasValidDeliveryPrice ? selectedDeliveryPrice : 0
  const formattedCheckoutAmount = isCheckoutPricePending
    ? '…'
    : hasValidDeliveryPrice
      ? formatPrice(checkoutAmount, country)
      : '—'
  useEffect(() => {
    const languageId = headerLanguage?.language_id
    const thirdPanelOffer = offers[2]
    if (
      languageId == null ||
      !country ||
      !thirdPanelOffer ||
      offersQuery.isFetching ||
      offersQuery.isError
    ) {
      return
    }

    const key = String(languageId)
    setThirdPanelSnapshots((current) =>
      current[key]
        ? current
        : { ...current, [key]: { offer: thirdPanelOffer, country } },
    )
  }, [
    country,
    headerLanguage?.language_id,
    offers,
    offersQuery.isError,
    offersQuery.isFetching,
  ])
  useEffect(() => {
    if (!selectedOffer || !country || !isCheckoutPricePending || offersQuery.isFetching) return
    if (offersQuery.isError) {
      setCheckoutError(
        offersQuery.error instanceof Error
          ? offersQuery.error.message
          : copy.pricingUnavailable,
      )
      return
    }
    if (!offersQuery.isSuccess) return

    const targetCountryId = String(country.country_id)
    const updatedOffer = offers[selectedOffer.offerIndex]
    const updatedPlan = updatedOffer?.Plans?.find(
      (plan) => plan.PlanName === selectedOffer.plan.PlanName,
    )
    if (!updatedOffer || !updatedPlan) {
      setCheckoutError(copy.pricingUnavailable)
      return
    }

    setCheckoutError('')
    setSelectedOffer((current) => {
      if (
        !current ||
        current.countryId === targetCountryId ||
        current.offerIndex !== selectedOffer.offerIndex ||
        current.plan.PlanName !== selectedOffer.plan.PlanName
      ) {
        return current
      }
      return {
        ...current,
        offer: updatedOffer,
        plan: updatedPlan,
        countryId: targetCountryId,
      }
    })
  }, [
    country,
    copy.pricingUnavailable,
    isCheckoutPricePending,
    offers,
    offersQuery.error,
    offersQuery.isError,
    offersQuery.isFetching,
    offersQuery.isSuccess,
    selectedOffer,
  ])

  function changeCountry(nextCountryId: string) {
    setCheckoutError('')
    setCountryId(nextCountryId)
  }

  function chooseOffer(offer: SubscriptionOffer, plan: SubscriptionPlan, offerIndex: number) {
    if (!country) return
    setCheckoutError('')
    setCheckoutFieldErrors({})
    setDeliveryMethod('post')
    setSelectedOffer({
      offer,
      plan,
      languageCode: offerIndex === 2 ? selectedLanguage?.code : undefined,
      offerIndex,
      countryId: String(country.country_id),
    })
  }

  function clearCheckoutFieldError(field: CheckoutField) {
    setCheckoutFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function startPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedOffer || !country) return
    if (isCheckoutPricePending) {
      setCheckoutError(copy.pricingUnavailable)
      return
    }

    const formData = new FormData(event.currentTarget)
    const fullName = String(formData.get('fullName') || '').trim()
    const email = String(formData.get('email') || '').trim()
    const phone = String(formData.get('phone') || '').trim()
    const address = String(formData.get('address') || '').trim()
    const city = String(formData.get('city') || '').trim()
    const state = String(formData.get('state') || '').trim()
    const postalCode = String(formData.get('postalCode') || '').trim()
    const values: Record<CheckoutField, string> = {
      fullName,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
    }
    const fieldErrors: Partial<Record<CheckoutField, string>> = {}

    for (const field of Object.keys(values) as CheckoutField[]) {
      const error = validateCheckoutField(field, values[field])
      if (error) fieldErrors[field] = getCheckoutFieldMessage(field, error, copy)
    }

    setCheckoutFieldErrors(fieldErrors)
    if (Object.keys(fieldErrors).length > 0) {
      setCheckoutError('')
      const firstInvalidField = Object.keys(fieldErrors)[0] as CheckoutField
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)
        ?.focus()
      return
    }

    const { offer, plan } = selectedOffer
    const planPriceId = plan.PlanPriceId
    if (planPriceId == null || String(planPriceId).trim() === '') {
      setCheckoutError(copy.pricingUnavailable)
      return
    }

    const amount = selectedDeliveryPrice
    const hasCourier = isIndia && deliveryMethod === 'fastCourier'
    if (!Number.isFinite(amount) || amount <= 0) {
      setCheckoutError(copy.pricingUnavailable)
      return
    }

    setIsCheckingOut(true)
    setCheckoutError('')

    try {
      const planId = `${plan.PlanPriceId}`
      const normalizedPlanName = plan.PlanName.toLowerCase()
      const term = normalizedPlanName.includes('year')
        ? 'oneYear'
        : normalizedPlanName.includes('month')
          ? 'sixMonths'
          : undefined
      const edition = getPlanEdition(offer.Title)
      await createSubscriptionCheckout({
        name: fullName,
        email,
        phone,
        planId,
        planSlug: planId,
        amount,
        countryCode: country.countrycode?.trim(),
        countryId: Number(country.country_id),
        deliveryMethod,
        ...(hasCourier && edition
          ? { edition, term, chargeIds: ['subscription', 'courier'] }
          : {}),
        ...(term ? { term } : {}),
        ...(selectedOffer.languageCode ? { languageCode: selectedOffer.languageCode } : {}),
        shippingAddress: {
          fullName,
          email,
          phone,
          address,
          city,
          state,
          postalCode,
          country: getCountryName(country.countrycode),
        },
      })
    } catch (error) {
      if (!isCancellationError(error)) {
        setCheckoutError(error instanceof Error ? error.message : copy.paymentStartFailed)
      }
      setIsCheckingOut(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-1 sm:space-y-6 sm:py-3">
      {paymentResult && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-950/50 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-result-title"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                paymentResult.success ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              }`}>
                {paymentResult.success
                  ? <Check className="h-6 w-6" />
                  : <X className="h-6 w-6" />}
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="payment-result-title" className="font-sans text-xl font-bold text-stone-900">
                  {paymentResult.success ? popupCopy.paymentSuccess : popupCopy.paymentFailure}
                </h2>
                <p className="mt-2 break-words text-sm leading-6 text-stone-600">
                  {paymentResult.message}
                </p>
              </div>
            </div>

            {(paymentResult.orderId || paymentResult.trackingId || paymentResult.amount || paymentResult.paymentMode) && (
              <dl className="mt-5 space-y-2 rounded-lg bg-stone-50 p-4 text-sm">
                {paymentResult.orderId && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">{popupCopy.orderIdLabel}</dt>
                    <dd className="break-all text-right font-medium text-stone-800">{paymentResult.orderId}</dd>
                  </div>
                )}
                {paymentResult.trackingId && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">{popupCopy.trackingIdLabel}</dt>
                    <dd className="break-all text-right font-medium text-stone-800">{paymentResult.trackingId}</dd>
                  </div>
                )}
                {paymentResult.amount && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">{popupCopy.amountLabel}</dt>
                    <dd className="text-right font-medium text-stone-800">{paymentResult.amount}</dd>
                  </div>
                )}
                {paymentResult.paymentMode && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-stone-500">{popupCopy.paymentModeLabel}</dt>
                    <dd className="text-right font-medium text-stone-800">{paymentResult.paymentMode}</dd>
                  </div>
                )}
              </dl>
            )}

            <button
              type="button"
              onClick={() => setPaymentResult(null)}
              className="mt-6 w-full rounded-md bg-brand-crimson px-4 py-2.5 font-sans text-sm font-bold text-white hover:bg-brand-darkRed"
            >
              {popupCopy.close}
            </button>
          </section>
        </div>
      )}

      {!selectedOffer && (
        <>
          <section className="overflow-hidden rounded-2xl border border-[#e5c9a7] border-l-[7px] bg-gradient-to-br from-white via-white to-[#fff7ed] px-4 py-2 shadow-sm sm:px-6 sm:py-2 lg:px-8">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:gap-4">
              <div className="min-w-0">
                <h1 className="break-words font-telugu text-lg font-bold leading-tight text-stone-900 sm:text-2xl">
                  {copy.title}
                </h1>
              </div>
              <div className="flex justify-end">
                <label className="flex shrink-0 items-center gap-2 whitespace-nowrap font-telugu text-xs font-semibold text-stone-700">
                  {copy.country}
                  <select
                    value={country?.country_id ?? ''}
                    onChange={(event) => changeCountry(event.target.value)}
                    className="h-9 w-28 rounded-lg border border-stone-300 bg-stone-50 px-2 text-[11px] text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15 disabled:cursor-not-allowed disabled:opacity-60 sm:w-40 sm:px-3 sm:text-xs"
                    disabled={countries.length === 0}
                  >
                    {countries.map((item) => (
                      <option key={item.country_id} value={item.country_id}>
                        {getCountryName(item.countrycode)} ({item.currency})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </section>
        </>
      )}

      {loading && !selectedOffer ? (
        <div role="status" className="flex items-center justify-center gap-3 py-16 text-stone-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          {copy.loading}
        </div>
      ) : pageError ? (
        <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {pageError.message}
        </p>
      ) : !country ? (
        <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {copy.countriesUnavailable}
        </p>
      ) : !selectedLanguage ? (
        <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {copy.languagesUnavailable}
        </p>
      ) : offers.length === 0 && !selectedOffer ? (
        <p className="rounded-xl border border-stone-200 bg-white p-6 text-center text-stone-600">
          {copy.noPlans}
        </p>
      ) : selectedOffer ? (
        <section aria-labelledby="checkout-title" className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-5 border-b border-stone-200 px-5 py-5 sm:px-8">
            <div>
              <p className="font-telugu text-xs font-bold uppercase tracking-widest text-brand-crimson">
                <ShieldCheck className="mr-1 inline h-4 w-4" />
                {copy.checkoutEyebrow}
              </p>
              <h2 id="checkout-title" className="mt-1 font-telugu text-2xl font-bold text-stone-900">
                {copy.checkoutTitle}
              </h2>
            </div>
            <ol aria-label={copy.checkoutProgress} className="flex items-center gap-2 text-xs font-semibold text-stone-500 sm:gap-3">
              {[copy.cartStep, copy.addressStep, copy.paymentStep].map((step, index) => (
                <li key={step} className="flex items-center gap-2">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                    index < 2 ? 'bg-brand-crimson text-white' : 'border border-stone-300 text-stone-500'
                  }`}>
                    {index + 1}
                  </span>
                  <span className={index < 2 ? 'text-brand-crimson' : ''}>{step}</span>
                  {index < 2 && <span aria-hidden="true" className="h-px w-4 bg-stone-300 sm:w-6" />}
                </li>
              ))}
            </ol>
          </div>

          <form onSubmit={startPayment} noValidate className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(260px,0.9fr)] lg:items-start">
            <section className="rounded-lg border border-stone-200 p-4 sm:p-5" aria-labelledby="delivery-address-title">
              <h3 id="delivery-address-title" className="font-telugu text-lg font-bold text-stone-900">
                {copy.deliveryAddress}
              </h3>
              <p className="mt-1 font-telugu text-sm text-stone-500">{copy.addressPrompt}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-medium text-stone-700">
                  {copy.name}
                  <input
                    name="fullName"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={150}
                    aria-invalid={Boolean(checkoutFieldErrors.fullName)}
                    aria-describedby={checkoutFieldErrors.fullName ? 'checkout-fullName-error' : undefined}
                    onChange={() => clearCheckoutFieldError('fullName')}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.fullName && (
                    <span id="checkout-fullName-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.fullName}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700">
                  {copy.email}
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    aria-invalid={Boolean(checkoutFieldErrors.email)}
                    aria-describedby={checkoutFieldErrors.email ? 'checkout-email-error' : undefined}
                    onChange={() => clearCheckoutFieldError('email')}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.email && (
                    <span id="checkout-email-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.email}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700 sm:col-span-2">
                  {copy.phone}
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    maxLength={30}
                    aria-invalid={Boolean(checkoutFieldErrors.phone)}
                    aria-describedby={checkoutFieldErrors.phone ? 'checkout-phone-error' : undefined}
                    onChange={(event) => {
                      event.currentTarget.value = event.currentTarget.value.replace(/[^\d+\s().-]/g, '')
                      clearCheckoutFieldError('phone')
                    }}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.phone && (
                    <span id="checkout-phone-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.phone}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700 sm:col-span-2">
                  {copy.address}
                  <textarea
                    name="address"
                    autoComplete="street-address"
                    rows={2}
                    required
                    maxLength={300}
                    aria-invalid={Boolean(checkoutFieldErrors.address)}
                    aria-describedby={checkoutFieldErrors.address ? 'checkout-address-error' : undefined}
                    onChange={() => clearCheckoutFieldError('address')}
                    className="rounded-md border border-stone-300 bg-stone-50 px-3 py-2 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.address && (
                    <span id="checkout-address-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.address}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700">
                  {copy.city}
                  <input
                    name="city"
                    autoComplete="address-level2"
                    required
                    maxLength={100}
                    aria-invalid={Boolean(checkoutFieldErrors.city)}
                    aria-describedby={checkoutFieldErrors.city ? 'checkout-city-error' : undefined}
                    onChange={() => clearCheckoutFieldError('city')}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.city && (
                    <span id="checkout-city-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.city}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700">
                  {copy.state}
                  <input
                    name="state"
                    autoComplete="address-level1"
                    required
                    maxLength={100}
                    aria-invalid={Boolean(checkoutFieldErrors.state)}
                    aria-describedby={checkoutFieldErrors.state ? 'checkout-state-error' : undefined}
                    onChange={() => clearCheckoutFieldError('state')}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.state && (
                    <span id="checkout-state-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.state}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700">
                  {copy.postalCode}
                  <input
                    name="postalCode"
                    autoComplete="postal-code"
                    required
                    maxLength={20}
                    aria-invalid={Boolean(checkoutFieldErrors.postalCode)}
                    aria-describedby={checkoutFieldErrors.postalCode ? 'checkout-postalCode-error' : undefined}
                    onChange={() => clearCheckoutFieldError('postalCode')}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson aria-invalid:border-red-600"
                  />
                  {checkoutFieldErrors.postalCode && (
                    <span id="checkout-postalCode-error" className="text-xs font-normal text-red-700">
                      {checkoutFieldErrors.postalCode}
                    </span>
                  )}
                </label>
                <label className="grid gap-1 text-xs font-medium text-stone-700">
                  {copy.checkoutCountry}
                  <select
                    value={country?.country_id ?? ''}
                    onChange={(event) => changeCountry(event.target.value)}
                    disabled={countries.length === 0}
                    className="h-10 rounded-md border border-stone-300 bg-stone-50 px-3 text-sm focus:border-brand-crimson focus:outline-none focus:ring-1 focus:ring-brand-crimson disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {countries.map((item) => (
                      <option key={item.country_id} value={item.country_id}>
                        {getCountryName(item.countrycode)} ({item.currency})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {checkoutError && (
                <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-800">
                  {checkoutError}
                </p>
              )}
              <div className="mt-4 border-t border-stone-200 pt-4">
                <div className="mb-3 flex items-center justify-between font-telugu text-sm font-semibold text-stone-800">
                  <span>{copy.amountToPay}</span>
                  <span>{formattedCheckoutAmount}</span>
                </div>
              </div>
            </section>

            <aside className="rounded-lg border border-stone-200 p-4 sm:p-5" aria-labelledby="order-summary-title">
              <h3 id="order-summary-title" className="font-telugu text-lg font-bold text-stone-900">
                {copy.orderSummary}
              </h3>
              {(!isIndia && Number(selectedOffer.plan.International_Price) > 0) ||
              (isIndia && deliveryMethod === 'fastCourier' && Number(selectedOffer.plan.Courier_Price) > 0) ? (
                <p className="mt-3 rounded-full bg-stone-100 px-3 py-1 text-center text-xs text-stone-600">
                  {copy.deliveryTo} {getCountryName(country.countrycode)}
                </p>
              ) : null}
              <div className="py-4">
                <h4 className="font-telugu text-xs font-semibold text-stone-500">
                  {copy.subscriptionPlan}
                </h4>
                <p className="mt-1 font-telugu text-sm font-semibold text-stone-800">
                  {getLocalizedOfferTitle(selectedOffer.offer.Title, copy)} - {selectedOffer.plan.PlanName}
                </p>
              </div>
              <fieldset className="mb-4 rounded-md border border-stone-200 px-3 py-2">
                <legend className="px-1 font-telugu text-xs font-semibold text-stone-700">
                  {copy.deliveryMethod}
                </legend>
                {isIndia ? (
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 font-telugu text-sm text-stone-700">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value="post"
                        checked={deliveryMethod === 'post'}
                        onChange={() => setDeliveryMethod('post')}
                        className="accent-brand-crimson"
                      />
                      {copy.post}
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 font-telugu text-sm text-stone-700">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value="fastCourier"
                        checked={deliveryMethod === 'fastCourier'}
                        onChange={() => setDeliveryMethod('fastCourier')}
                        className="accent-brand-crimson"
                      />
                      {copy.fastCourier}
                    </label>
                  </div>
                ) : (
                  <label className="inline-flex items-center gap-2 py-1 font-telugu text-sm text-stone-700">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="airParcel"
                      checked
                      readOnly
                      className="accent-brand-crimson"
                    />
                    {copy.airParcel}
                  </label>
                )}
              </fieldset>
              <div className="flex items-center justify-between border-t border-stone-200 pt-4 font-telugu font-bold text-stone-900">
                <span>{copy.total}</span>
                <span>{formattedCheckoutAmount}</span>
              </div>
              <button
                type="submit"
                disabled={isCheckingOut || isCheckoutPricePending}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-crimson px-4 py-3 font-telugu text-sm font-bold text-white hover:bg-brand-darkRed disabled:cursor-wait disabled:opacity-70"
              >
                {isCheckingOut ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> {copy.startingPayment}</>
                ) : (
                  <>{copy.paySecurely} · {formattedCheckoutAmount}<ArrowRight className="h-4 w-4" /></>
                )}
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-center font-telugu text-xs font-medium text-emerald-800">
                <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                {copy.inclusiveCharges}
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-md bg-stone-50 px-3 py-2 text-[11px] text-stone-500">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-crimson" />
                <p className="font-telugu">{copy.securePayment}</p>
              </div>
            </aside>

            <div className="lg:col-span-2">
              <button
                type="button"
                disabled={isCheckingOut}
                onClick={() => setSelectedOffer(null)}
                className="font-telugu text-sm font-semibold text-brand-crimson hover:underline disabled:opacity-50"
              >
                {copy.backToPlans}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section aria-label={copy.plansLabel}>
          <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {offers.map((offer, offerIndex) => {
              const thirdPanelSnapshot =
                offerIndex === 2 && headerLanguage
                  ? thirdPanelSnapshots[String(headerLanguage.language_id)]
                  : undefined
              const panelOffer = thirdPanelSnapshot?.offer || offer
              const panelCountry = thirdPanelSnapshot?.country || country
              const plans = Array.isArray(panelOffer.Plans) ? panelOffer.Plans : []
              const selectedPlan =
                plans.find((item) => item.PlanName === selectedTerms[offerIndex]) || plans[0]
              const checkoutPlan =
                offerIndex === 2
                  ? offer.Plans?.find((item) => item.PlanName === selectedPlan?.PlanName)
                  : selectedPlan
              const displayedPrice = Number(
                offerIndex === 2 || isIndia
                  ? selectedPlan?.Price
                  : selectedPlan?.International_Price,
              )
              const hasDisplayedPrice =
                Number.isFinite(displayedPrice) && displayedPrice > 0
              const isDisplayedPriceRefreshing =
                offerIndex !== 2 && offersQuery.isPlaceholderData
              const popular = offerIndex === 0
              const panelContent = subscriptionPanels[offerIndex]
              const panelFeatures = panelContent
                ? panelContent.features.map((feature) =>
                    language === 'te' ? feature.telugu : feature.english,
                  )
                : copy.features
              return (
                <article
                  key={`${panelOffer.Title}-${offerIndex}`}
                  className={`relative flex flex-col rounded-2xl bg-white p-4 transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-5 ${
                    popular
                      ? 'border-2 border-brand-crimson shadow-lg shadow-red-900/10'
                      : 'border border-stone-200 shadow-sm'
                  }`}
                >
                  {popular && (
                    <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-brand-crimson px-3 py-1 text-xs font-bold text-white">
                      <Sparkles className="h-3.5 w-3.5" /> {copy.bestValue}
                    </span>
                  )}
                  <div className={`grid grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-3 rounded-xl p-2.5 sm:gap-4 sm:p-3 ${
                    popular ? 'bg-red-50/70' : 'bg-stone-50'
                  }`}>
                    <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-lg bg-white shadow-sm sm:min-h-[260px]">
                      <img
                        src={panelOffer.Image || noImage}
                        alt={panelOffer.Title}
                        onError={handleOfferImageError}
                        className="h-full max-h-[260px] w-full object-contain"
                      />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-brand-crimson sm:text-[10px]">
                        {panelContent
                          ? language === 'te'
                            ? panelContent.label
                            : panelContent.englishLabel
                          : copy.allAccess}
                      </p>
                      <h3
                        className={`mt-1 break-words text-base font-bold leading-snug text-stone-900 sm:text-lg ${
                          language === 'te' ? 'font-telugu' : ''
                        }`}
                      >
                        {panelContent
                          ? language === 'te'
                            ? panelContent.title
                            : panelContent.englishTitle
                          : panelOffer.Title}
                      </h3>

                      <div className="mt-3 grid gap-2">
                        {plans.length > 1 ? (
                          <label className="grid gap-1 font-telugu text-[10px] font-semibold text-stone-700">
                            
                            <select
                              value={selectedPlan?.PlanName || ''}
                              onChange={(event) =>
                                setSelectedTerms((current) => ({
                                  ...current,
                                  [offerIndex]: event.target.value,
                                }))
                              }
                              className="h-9 w-full min-w-0 rounded-md border border-stone-300 bg-white px-2 text-xs text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                            >
                              {plans.map((item) => (
                                <option key={item.PlanName} value={item.PlanName}>
                                  {item.PlanName}
                                </option>
                              ))}
                            </select>
                          </label>
                        ) : selectedPlan ? (
                          <div className="rounded-md border border-stone-200 bg-white px-2 py-1.5">
                            <p className="font-telugu text-[10px] font-semibold text-stone-500">
                              {copy.term}
                            </p>
                            <p className="mt-0.5 break-words text-xs font-semibold text-stone-800">
                              {selectedPlan.PlanName}
                            </p>
                          </div>
                        ) : null}

                        {offerIndex === 2 && offerLanguages.length > 0 && (
                          <label className="grid gap-1 font-telugu text-[10px] font-semibold text-stone-700">
                            {copy.language}
                            <select
                              value={selectedLanguage?.code || ''}
                              className="h-9 w-full min-w-0 rounded-md border border-stone-300 bg-white px-2 text-xs text-stone-900 outline-none transition focus:border-brand-crimson focus:ring-2 focus:ring-brand-crimson/15"
                              onChange={(event) => setSelectedLanguageCode(event.target.value)}
                            >
                              {offerLanguages.map((item) => (
                                <option key={item.language_id} value={item.code}>
                                  {item.description}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                      </div>

                      {(offerIndex !== 2 || isIndia) && (
                        <div className="mt-auto pt-3">
                          <p className="font-serif text-2xl font-bold leading-tight text-stone-900 sm:text-3xl">
                            {isDisplayedPriceRefreshing
                              ? '…'
                              : hasDisplayedPrice
                                ? formatPrice(displayedPrice, panelCountry)
                                : '—'}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <ul className="mt-5 flex-1 space-y-3">
                    {panelFeatures.map((feature) => (
                      <li
                        key={feature}
                        className={`flex gap-2 text-sm leading-6 text-stone-700 ${
                          language === 'te' ? 'font-telugu' : ''
                        }`}
                      >
                        <Check className="mt-1 h-4 w-4 shrink-0 text-brand-crimson" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={
                      !selectedPlan ||
                      !country ||
                      !checkoutPlan ||
                      offersQuery.isPlaceholderData ||
                      (offerIndex === 2 && !isIndia)
                    }
                    onClick={() => {
                      if (checkoutPlan) chooseOffer(offer, checkoutPlan, offerIndex)
                    }}
                    className={`mt-6 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 font-telugu text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      popular
                        ? 'bg-brand-crimson text-white hover:bg-brand-darkRed'
                        : 'border border-brand-crimson text-brand-crimson hover:bg-red-50'
                    }`}
                  >
                    {copy.subscribe} <ArrowRight className="h-4 w-4" />
                  </button>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {languagesQuery.error && !isCancellationError(languagesQuery.error) && (
        <p role="status" className="text-sm text-amber-800">
          భాషల జాబితాను లోడ్ చేయలేకపోయాము: {languagesQuery.error.message}
        </p>
      )}

        {/* <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
          <h2 className="font-telugu text-2xl font-bold text-stone-900">{copy.faqTitle}</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {copy.faqs.map(([question, answer]) => (
              <article key={question}>
                <h3 className="font-telugu font-bold text-stone-800">{question}</h3>
                <p className="mt-2 font-telugu text-sm leading-6 text-stone-600">{answer}</p>
              </article>
            ))}
          </div>
        </section> */}


    </div>
  )
}
