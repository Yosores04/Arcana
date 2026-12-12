import { createRoot } from 'react-dom/client'
import '@fontsource-variable/cinzel/wght.css'
import '@fontsource-variable/cormorant-garamond/wght.css'
import '@fontsource-variable/cormorant-garamond/wght-italic.css'
import App from './App'
import './styles/base.css'
import './styles/motion.css'

createRoot(document.getElementById('root')!).render(<App/>)
