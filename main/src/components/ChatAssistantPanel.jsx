import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, X, Send, ArrowRight, ExternalLink, MessageCircle, Phone } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import { scrollToId } from '../utils/scroll'
import { TOPICS, matchIntent } from '../data/chatbotKnowledge'
import { WHATSAPP_TEAM } from '../data/whatsappTeam'

// Loaded on demand (React.lazy) the first time the assistant is opened.
const GREETING = "Hi! I'm the VFS Assistant. I can tell you about our services — pick a topic or type your question."
const FALLBACK = "Sorry, I didn't catch that. Here are the topics I can help with — or talk to a person on WhatsApp."
const MENU = '__menu'

const ACTION_ICON = { link: ExternalLink, whatsapp: MessageCircle, callback: Phone }

export default function ChatAssistantPanel({ onClose, currentView, onViewChange }) {
  const { t } = useLanguage()
  const [messages, setMessages] = useState([{ from: 'bot', text: GREETING, chips: TOPICS.map(x => x.id) }])
  const [input, setInput] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }) }, [messages])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const answer = (item) => item
    ? { from: 'bot', text: item.answer, actions: item.actions, chips: [MENU] }
    : { from: 'bot', text: FALLBACK, chips: TOPICS.map(x => x.id), actions: [{ type: 'whatsapp', label: 'Chat on WhatsApp', target: 'a query' }] }

  const ask = (userText, item) => setMessages(m => [...m, { from: 'user', text: userText }, answer(item)])

  const pickChip = (id) => {
    if (id === MENU) { setMessages(m => [...m, { from: 'bot', text: 'Here are all the topics I can help with:', chips: TOPICS.map(x => x.id) }]); return }
    const topic = TOPICS.find(x => x.id === id)
    ask(t(topic.label), topic)
  }

  const submit = (e) => {
    e.preventDefault()
    const q = input.trim()
    if (!q) return
    setInput('')
    ask(q, matchIntent(q))
  }

  const goToSection = (id) => {
    if (currentView !== 'home') { onViewChange('home'); setTimeout(() => scrollToId(id), 150) } else scrollToId(id)
  }

  const runAction = (a) => {
    if (a.type === 'link') { window.open(a.target, '_blank', 'noopener,noreferrer'); return }
    if (a.type === 'whatsapp') {
      const text = encodeURIComponent(`Hello Vemuri Financial Services! I would like to know about ${a.target}.`)
      window.open(`https://wa.me/${WHATSAPP_TEAM[0].phone}?text=${text}`, '_blank', 'noopener,noreferrer')
      return
    }
    if (a.type === 'view') { onViewChange(a.target); window.scrollTo(0, 0) }
    if (a.type === 'section' || a.type === 'callback') goToSection(a.target)
    onClose() // in-page navigation: get out of the way so the visitor sees it
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-label={t('VFS Assistant')}
      className="fixed bottom-24 left-4 sm:left-6 z-50 w-[calc(100vw-2rem)] max-w-sm h-[min(560px,calc(100dvh-8rem))] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="bg-primary-600 px-4 py-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-white font-bold leading-snug">{t('VFS Assistant')}</p>
          <p className="text-white/80 text-[11px] leading-snug">{t('Automated help · information only, not investment advice')}</p>
        </div>
        <button onClick={onClose} className="text-white hover:bg-white/20 p-2 rounded-full transition-colors" aria-label={t('Close')}>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Conversation */}
      <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-3 bg-gray-50" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.from === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div className={`max-w-[88%] ${m.from === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-2`}>
              <div className={m.from === 'user'
                ? 'bg-primary-600 text-white rounded-2xl rounded-br-sm px-3.5 py-2 text-sm'
                : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm leading-relaxed'}>
                {/* visitor text is rendered as plain text (React escapes it) */}
                {m.from === 'user' ? m.text : t(m.text)}
              </div>

              {m.actions?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {m.actions.map((a, j) => {
                    const Icon = ACTION_ICON[a.type] || ArrowRight
                    return (
                      <button key={j} type="button" onClick={() => runAction(a)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-100 border border-primary-100 text-xs font-semibold text-primary-700 transition-colors">
                        <Icon className="w-3.5 h-3.5" /> {t(a.label)}
                      </button>
                    )
                  })}
                </div>
              )}

              {i === messages.length - 1 && m.chips?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {m.chips.map((id) => (
                    <button key={id} type="button" onClick={() => pickChip(id)}
                      className="px-3 py-1.5 rounded-full bg-white border border-gray-200 hover:border-primary-400 hover:text-primary-700 text-xs font-medium text-gray-700 transition-colors">
                      {id === MENU ? t('All topics') : t(TOPICS.find(x => x.id === id).label)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={submit} className="border-t border-gray-100 p-2 flex items-center gap-2 bg-white">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={300}
          placeholder={t('Type your question…')}
          aria-label={t('Type your question…')}
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
        />
        <button type="submit" className="w-10 h-10 rounded-xl bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center flex-shrink-0 transition-colors" aria-label={t('Send')}>
          <Send className="w-4 h-4" />
        </button>
      </form>
      <p className="px-3 pb-2 bg-white text-[10px] leading-snug text-gray-400">
        {t('Mutual Fund investments are subject to market risks, read all scheme related documents carefully.')}
      </p>
    </motion.div>
  )
}
