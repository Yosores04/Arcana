import { createRoot } from 'react-dom/client'
import '@fontsource-variable/cinzel/wght.css'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import App from './App'
import { localAsset } from './lib/assets'
import './styles/base.css'
import './styles/motion.css'

createRoot(document.getElementById('root')!).render(<App/>)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(localAsset('sw.js')).catch(() => {
      // Hosting without service workers still supports the full online experience.
    })
  })
}
