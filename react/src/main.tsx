import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-jp/wght.css'
import './builder.css'
import './index.css'
import NipponQuestApp from './NipponQuestApp'
import { reportWebVitals } from './reportWebVitals'
// @ts-ignore -- shared JavaScript persistence module
import { getRecoveryBackup, load } from '../../js/store.js'

type StartupState =
  | { ready: true }
  | { ready: false; error: string; backup: ReturnType<typeof getRecoveryBackup> }

function attemptStartup(): StartupState {
  try {
    load()
    return { ready: true }
  } catch (error) {
    return {
      ready: false,
      error: error instanceof Error ? error.message : 'No se pudo leer el progreso guardado.',
      backup: getRecoveryBackup(),
    }
  }
}

function RecoveryScreen({ state, onRetry }: {
  state: Extract<StartupState, { ready: false }>
  onRetry: () => void
}) {
  const [copyMessage, setCopyMessage] = useState('')
  const copyBackup = async () => {
    if (!state.backup) {
      setCopyMessage('No hay ninguna copia de respaldo disponible.')
      return
    }
    try {
      await navigator.clipboard.writeText(state.backup.raw)
      setCopyMessage('Copia original copiada sin modificar el contenido.')
    } catch {
      setCopyMessage('No se pudo acceder al portapapeles. El respaldo sigue intacto.')
    }
  }

  return (
    <main className="nq-recovery" role="alert">
      <div className="nq-recovery-card">
        <div className="nq-recovery-mark" aria-hidden="true">NQ</div>
        <p className="nq-recovery-eyebrow">NIPPON QUEST · RECUPERACIÓN</p>
        <h1>No pudimos abrir tu progreso</h1>
        <p className="nq-recovery-copy">
          Por seguridad, Nippon Quest no inició la aplicación ni guardó datos.
          Tu progreso almacenado permanece intacto.
        </p>
        <p className="nq-recovery-error">{state.error}</p>
        {state.backup ? (
          <p className="nq-recovery-source">
            Copia disponible: <code>{state.backup.key}</code>
          </p>
        ) : (
          <p className="nq-recovery-source">
            No se encontró ninguna copia de respaldo disponible. No se intentará
            simular una recuperación.
          </p>
        )}
        <div className="nq-recovery-actions">
          <button className="nq-recovery-primary" onClick={onRetry}>Reintentar lectura</button>
          <button className="nq-recovery-secondary" onClick={copyBackup} disabled={!state.backup}>
            Copiar respaldo original
          </button>
        </div>
        <p className="nq-recovery-status" role="status" aria-live="polite">{copyMessage}</p>
      </div>
    </main>
  )
}

function Bootstrap() {
  const [startup, setStartup] = useState<StartupState>(attemptStartup)
  if (!startup.ready) {
    return <RecoveryScreen state={startup} onRetry={() => setStartup(attemptStartup())} />
  }
  return <StrictMode><NipponQuestApp /></StrictMode>
}

createRoot(document.getElementById('root')!).render(<Bootstrap />)
reportWebVitals()
