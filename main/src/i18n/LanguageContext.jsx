import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from './languages'
import { LanguageContext } from './context'

const STORAGE_KEY = 'vfs-language'

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored && SUPPORTED_LANGUAGES[stored] ? stored : DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

// The dictionaries (~400 KB for all five languages) are only needed when a
// visitor picks a non-English language, so they load on demand as their own
// chunk instead of riding along in every visitor's main bundle. Started as
// early as possible when a non-English language is already saved.
let dictionariesPromise = null
const loadDictionaries = () => (dictionariesPromise ??= import('./translations').then(m => m.translations))
if (readStoredLanguage() !== DEFAULT_LANGUAGE) loadDictionaries()

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLanguage)
  const [dictionaries, setDictionaries] = useState(null)

  useEffect(() => {
    if (lang === DEFAULT_LANGUAGE || dictionaries) return
    let active = true
    loadDictionaries().then((d) => { if (active) setDictionaries(d) }).catch(() => { /* stay in English */ })
    return () => { active = false }
  }, [lang, dictionaries])

  const setLang = useCallback((next) => {
    if (!SUPPORTED_LANGUAGES[next]) return
    setLangState(next)
    try { window.localStorage.setItem(STORAGE_KEY, next) } catch { /* private browsing, etc. — non-fatal */ }
  }, [])

  // t(text) always fails open: an untranslated string, an unsupported
  // language, a key missing from that language's dictionary, or the
  // dictionaries still loading all just return the original English text,
  // never a blank or a broken key — same contract as vfsoffice's
  // inc/i18n.php t().
  const t = useCallback((text) => {
    if (lang === DEFAULT_LANGUAGE || !dictionaries) return text
    return dictionaries[lang]?.[text] ?? text
  }, [lang, dictionaries])

  const value = useMemo(() => ({ lang, setLang, t, languages: SUPPORTED_LANGUAGES }), [lang, setLang, t])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
