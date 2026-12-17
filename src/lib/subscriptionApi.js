import { API_BASE_URL } from './apiBaseUrl'

async function request(endpoint, { method = 'GET', body, signal, unwrap = true } = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal,
  })

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `Request failed (HTTP ${response.status}).`)
  }

  if (payload?.success === false) {
    throw new Error(payload.message || payload.error || 'The request was unsuccessful.')
  }

  return unwrap ? payload?.data ?? payload?.result ?? payload : payload
}

// Build a hidden form and POST it to CCAvenue (they require a browser form POST, not fetch/XHR).
function postToGateway(checkoutResponse) {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = checkoutResponse.gatewayUrl
  ;[
    ['encRequest', checkoutResponse.encRequest],
    ['access_code', checkoutResponse.accessCode],
  ].forEach(([name, value]) => {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  })
  document.body.appendChild(form)
  form.submit()
}

function asArray(payload, label) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.items)) return payload.items
  throw new Error(`The subscription service returned invalid ${label}.`)
}

export async function verifySubscriberLogin(email, password) {
  const result = await request('/Subscriber/VerifySubscriberLogin', {
    method: 'POST',
    body: { subscriber_name: email, password, email },
  })

  if (!result || typeof result !== 'object' || typeof result.status !== 'string') {
    throw new Error('The login service returned an unexpected response.')
  }

  if (
    result.status.toLowerCase() === 'success' &&
    (
      typeof result.subscriber_id !== 'number' ||
      typeof result.subscriber_name !== 'string' ||
      typeof result.email !== 'string'
    )
  ) {
    throw new Error('The login service returned incomplete subscriber details.')
  }

  return result
}

export async function addNewSubscriber(subscriber) {
  return request('/Subscriber/AddNewSubscriber', {
    method: 'POST',
    body: subscriber,
  })
}

export async function getSubscriptionOffers({ countryId, languageId, signal } = {}) {
  const params = new URLSearchParams({
    CountryId: String(countryId),
    LanguageId: String(languageId),
  })
  return asArray(
    await request(`/subscriptionplan/GetAllSubscriptionPlans?${params}`, { signal }),
    'plans',
  )
}

export async function getSubscriptionCountries({ signal } = {}) {
  return asArray(await request('/master/GetAllCountries', { signal }), 'countries')
}

export async function getSubscriptionLanguages({ signal } = {}) {
  return asArray(await request('/master/GetAllLanguages', { signal }), 'languages')
}

export async function getContactEmailDetails({ signal } = {}) {
  return asArray(
    await request('/master/GetContactEmailDetails', { signal }),
    'contact details',
  )
}

export async function submitContactEnquiry(enquiry) {
  return request('/contact/submit-enquiry', { method: 'POST', body: enquiry })
}

// export async function createSubscriptionCheckout(checkoutData) {
//   return request('/payment/create-order', { method: 'POST', body: checkoutData })
// }

export async function createSubscriptionCheckout(checkoutData) {
 // return request('/payment/initiate', { method: 'POST', body: checkoutData })
  const checkout = await request('/payment/initiate', {
    method: 'POST',
    body: checkoutData,
  })
  postToGateway(checkout)
  return checkout
}


export async function verifySubscriptionPayment(payment) {
  const result = await request('/payment/verify', {
    method: 'POST',
    unwrap: false,
    body: {
      orderId: payment.razorpay_order_id,
      paymentId: payment.razorpay_payment_id,
      signature: payment.razorpay_signature,
    },
  })

  if (result?.success !== true) {
    throw new Error(result?.message || result?.error || 'Payment could not be verified.')
  }

  return result
}
