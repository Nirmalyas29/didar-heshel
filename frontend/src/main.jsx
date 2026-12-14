import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/index.css'
import App from '@/app/App'
import { loadContent } from '@/lib/content'

// Content saved in the admin panel is fetched once, before the first render, so the
// page never flashes the built-in copy. On failure it resolves anyway with defaults.
const root = createRoot(document.getElementById('root'))

loadContent().finally(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
