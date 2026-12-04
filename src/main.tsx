import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import StoryPage from './story/StoryPage.tsx'

// Tek ek sayfa için yönlendirme kütüphanesi gerekmez: adres /story ise hikâye açılır.
// Cloudflare'de bu adres wrangler.jsonc'deki "single-page-application" ayarıyla çalışır.
const isStory = window.location.pathname.replace(/\/$/, '') === '/story'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isStory ? <StoryPage /> : <App />}
  </StrictMode>,
)
