export type OrderStatus = 'active' | 'expired' | 'cancelled'

export type OrderHistoryItem = {
  orderNumber: string
  subscriptionPlan: string
  price?: string | number | null
  startDate: string
  endDate: string
  status: OrderStatus
}

export type OrderHistoryResponse = {
  username: string
  orders: OrderHistoryItem[]
}

const mockUsername = 'swati.reader'

const mockOrders: OrderHistoryItem[] = [
  {
    orderNumber: 'SW-2026-10482',
    subscriptionPlan: 'Swati Monthly — Telugu',
    startDate: '2026-11-01',
    endDate: '2026-11-30',
    status: 'active',
  },
  {
    orderNumber: 'SW-2026-09837',
    subscriptionPlan: 'Swati Annual — Telugu',
    startDate: '2026-06-15',
    endDate: '2027-06-14',
    status: 'active',
  },
  {
    orderNumber: 'SW-2025-07126',
    subscriptionPlan: 'Swati Monthly — English',
    startDate: '2025-10-01',
    endDate: '2025-10-31',
    status: 'expired',
  },
]

export async function getOrderHistory(
  signal?: AbortSignal,
): Promise<OrderHistoryResponse> {
  if (signal?.aborted) {
    throw new DOMException('The request was aborted.', 'AbortError')
  }

  return {
    username: mockUsername,
    orders: mockOrders.map((order) => ({ ...order })),
  }
}

export async function cancelOrder(orderNumber: string): Promise<void> {
  const order = mockOrders.find((item) => item.orderNumber === orderNumber)

  if (!order || order.status !== 'active') {
    throw new Error('This order cannot be cancelled.')
  }

  order.status = 'cancelled'
}
