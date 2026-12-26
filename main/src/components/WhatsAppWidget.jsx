import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, ChevronRight } from 'lucide-react'
import { useLanguage } from '../i18n/useLanguage'
import { WHATSAPP_TEAM, isAvailableNow } from '../data/whatsappTeam'

const WhatsAppIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.888-.788-1.489-1.761-1.663-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
)

// Photo if the team entry has one, otherwise coloured initials.
const Avatar = ({ member, size = 'w-14 h-14 text-lg' }) => {
  const [broken, setBroken] = useState(false)
  if (member.photo && !broken) {
    return <img src={member.photo} alt="" onError={() => setBroken(true)} className={`${size} rounded-full object-cover flex-shrink-0 border-2 border-white shadow`} />
  }
  const words = member.name.trim().split(/\s+/)
  const initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase()
  return (
    <div className={`${size} rounded-full flex-shrink-0 bg-primary-500 text-white font-bold flex items-center justify-center border-2 border-white shadow`} aria-hidden="true">
      {initials}
    </div>
  )
}

const EMPTY_FORM = { name: '', email: '', interest: 'SIP Mutual Funds', message: '' }

export default function WhatsAppWidget() {
  const { t } = useLanguage()
  const [view, setView] = useState('closed') // 'closed' | 'panel' | 'form'
  const [agent, setAgent] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)

  // Lock page scroll only while the full-screen form is open.
  useEffect(() => {
    document.body.style.overflow = view === 'form' ? 'hidden' : 'unset'
    return () => { document.body.style.overflow = 'unset' }
  }, [view])

  useEffect(() => {
    if (view === 'closed') return
    const onKey = (e) => { if (e.key === 'Escape') setView('closed') }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view])

  const openForm = (member) => {
    setAgent(member)
    setFormData({ ...EMPTY_FORM, interest: member.interest || EMPTY_FORM.interest })
    setView('form')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const to = agent || WHATSAPP_TEAM[0]

    // Message the team member receives (kept in English on purpose).
    const text = `Hello Vemuri Financial Services!%0A%0A*Name:* ${formData.name}%0A*Email:* ${formData.email ? formData.email : 'Not provided'}%0A*Looking For:* ${formData.interest}%0A*Message:* ${formData.message}`
    const whatsappUrl = `https://api.whatsapp.com/send/?phone=${to.phone}&text=${text}&type=phone_number&app_absent=0`
    window.open(whatsappUrl, '_blank')

    setView('closed')
    setFormData(EMPTY_FORM)
  }

  return (
    <>
      {/* Team panel — pick who to chat with */}
      <AnimatePresence>
        {view === 'panel' && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setView('closed')} aria-hidden="true" />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              role="dialog"
              aria-label={t('Welcome to Vemuri Financial Services')}
              className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100"
            >
              <div className="bg-[#25D366] px-4 py-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <WhatsAppIcon className="w-7 h-7 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-white font-bold leading-snug">{t('Welcome to Vemuri Financial Services')}</p>
                  <p className="text-white/90 text-xs">{t('Choose who you would like to chat with')}</p>
                </div>
              </div>

              <ul className="max-h-[60vh] overflow-y-auto divide-y divide-gray-100">
                {WHATSAPP_TEAM.map((member) => {
                  const available = isAvailableNow(member)
                  return (
                    <li key={member.id}>
                      <button
                        type="button"
                        onClick={() => openForm(member)}
                        className="w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-gray-50 transition-colors group"
                      >
                        <Avatar member={member} />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-gray-500 leading-snug">{t(member.role)}</p>
                          <p className="text-base font-bold text-gray-900 leading-snug">{member.name}</p>
                          <p className={`text-xs flex items-center gap-1.5 ${available ? 'text-green-700' : 'text-gray-500'}`}>
                            <span className={`w-2.5 h-2.5 rounded-full ${available ? 'bg-green-600' : 'bg-gray-400'}`} />
                            {available ? t('Available now') : t('Away · replies next working day')}
                          </p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#25D366] flex-shrink-0" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Enquiry form for the chosen team member */}
      <AnimatePresence>
        {view === 'form' && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
              onClick={() => setView('closed')}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="bg-primary-500 px-5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {agent && <Avatar member={agent} size="w-11 h-11 text-sm" />}
                  <div className="min-w-0">
                    <h3 className="text-white font-bold text-lg leading-snug">{t('Start a Conversation')}</h3>
                    <p className="text-white/80 text-sm truncate">
                      {agent ? `${agent.name} · ${t(agent.role)}` : t('We usually reply in a few minutes')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setView('closed')}
                  className="text-white hover:bg-white/20 p-2 rounded-full transition-colors flex-shrink-0"
                  aria-label={t('Close')}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="px-5 py-4 overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-0.5">
                      {t('Your Name')} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20 transition-all outline-none text-sm"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-0.5">
                      {t('Email Address')} <span className="text-gray-400 font-normal">({t('Optional')})</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20 transition-all outline-none text-sm"
                      placeholder="john@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-0.5">
                      {t('What are you looking for?')}
                    </label>
                    <select
                      name="interest"
                      value={formData.interest}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20 transition-all outline-none bg-white text-sm"
                    >
                      <option value="SIP Mutual Funds">{t('SIP Mutual Funds')}</option>
                      <option value="SWP & Regular Income">{t('SWP & Regular Income')}</option>
                      <option value="Fixed Deposits">{t('Fixed Deposits')}</option>
                      <option value="Bonds">{t('Bonds')}</option>
                      <option value="NPS">NPS</option>
                      <option value="Loan Against Securities">{t('Loan Against Securities')}</option>
                      <option value="Loan Against Mutual funds">{t('Loan Against Mutual funds')}</option>
                      <option value="Loan Assistance">{t('Loan Assistance')}</option>
                      <option value="EPF">EPF</option>
                      <option value="Services">{t('Services')}</option>
                      <option value="Others">{t('Others')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-0.5">
                      {t('How can we help?')} <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={2}
                      value={formData.message}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20 transition-all outline-none resize-none text-sm"
                      placeholder={t('Tell us a bit about your requirements...')}
                    />
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-2.5 px-6 rounded-xl shadow-lg shadow-primary-500/30 transition-all flex items-center justify-center gap-2 group"
                    >
                      {t('Continue to WhatsApp')}
                      <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Button — toggles the team panel */}
      <button
        onClick={() => setView(view === 'panel' ? 'closed' : 'panel')}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:bg-[#20bd5a] hover:scale-110 hover:shadow-xl transition-all duration-300"
        aria-label={view === 'panel' ? t('Close') : t('Chat on WhatsApp')}
        aria-expanded={view === 'panel'}
      >
        {view === 'panel' ? <X className="w-7 h-7" /> : <WhatsAppIcon className="w-8 h-8" />}
      </button>
    </>
  )
}
