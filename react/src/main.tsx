import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-jp/wght.css'
import './builder.css'
import './index.css'
import NipponQuestApp from './NipponQuestApp'
import { reportWebVitals } from './reportWebVitals'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NipponQuestApp />
  </StrictMode>,
)

reportWebVitals()
