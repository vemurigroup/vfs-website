import React, { Suspense, lazy, useState } from 'react'
import { Bot, X } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'

// Only this small launcher is in the main bundle; the panel and its
// knowledge base load the first time someone opens the assistant.
const ChatAssistantPanel = lazy(() => import('./ChatAssistantPanel'))

export default function ChatAssistant({ currentView, onViewChange }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)

  return (
    <>
      {open && (
        <Suspense fallback={null}>
          <ChatAssistantPanel onClose={() => setOpen(false)} currentView={currentView} onViewChange={onViewChange} />
        </Suspense>
      )}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 left-4 sm:left-6 z-50 flex items-center gap-2 h-14 pl-4 pr-5 rounded-full bg-primary-600 text-white shadow-lg hover:bg-primary-700 hover:shadow-xl transition-all duration-300"
        aria-label={open ? t('Close') : t('Open chat assistant')}
        aria-expanded={open}
      >
        {open ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
        <span className="text-sm font-semibold hidden sm:inline">{open ? t('Close') : t('Ask us')}</span>
      </button>
    </>
  )
}
