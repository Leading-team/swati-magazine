import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'
import { initializeGoogleAnalytics } from './lib/analytics'
import './index.css'

const queryClient = new QueryClient()
initializeGoogleAnalytics(import.meta.env.VITE_GA_MEASUREMENT_ID?.trim())

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/blob-image-cache-sw.js').catch((error) => {
      console.error('Failed to register the blob image cache.', error)
    })
  })
}

const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
})

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('The root element was not found.')

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </React.StrictMode>,
)