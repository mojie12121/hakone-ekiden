import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'ja' | 'zh'

export const LANGS: { id: Lang; label: string; htmlLang: string }[] = [
  { id: 'ja', label: '日本語', htmlLang: 'ja' },
  { id: 'zh', label: '中文', htmlLang: 'zh-CN' },
]

const STORAGE_KEY = 'hakone-ekiden-lang'

const LANG_PARAM = 'lang'

function detectLang(): Lang {
  if (typeof window === 'undefined') return 'ja'
  const fromUrl = new URLSearchParams(window.location.search).get(LANG_PARAM)
  if (fromUrl === 'ja' || fromUrl === 'zh') return fromUrl
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'ja' || saved === 'zh') return saved
  } catch {
    /* ストレージが使えない環境では無視 */
  }
  return window.navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'ja'
}

type LangContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
}

const LangContext = createContext<LangContextValue>({ lang: 'ja', setLang: () => {} })

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* 保存できなくても表示は切り替える */
    }
    try {
      const url = new URL(window.location.href)
      url.searchParams.set(LANG_PARAM, next)
      window.history.replaceState(null, '', url)
    } catch {
      /* URL を更新できない環境でも表示は切り替える */
    }
  }, [])

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}
