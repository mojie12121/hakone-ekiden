import { useMemo } from 'react'
import { useLang } from './LanguageContext'
import { messages } from './messages'
import {
  SECTIONS,
  RACE_FACTS,
  GLOSSARY,
  HISTORY,
  FAQ,
  TEAM_SLOTS,
  FLOW,
} from '../data/race'
import {
  ZH_SECTIONS,
  ZH_FACTS,
  ZH_GLOSSARY,
  ZH_HISTORY,
  ZH_FAQ,
  ZH_SLOTS,
  ZH_FLOW,
} from './content.zh'

/** 現在の言語に合わせた UI 文言とコンテンツを返す */
export function useContent() {
  const { lang, setLang } = useLang()

  return useMemo(() => {
    const ui = messages[lang]
    const isJa = lang === 'ja'

    return {
      lang,
      setLang,
      ui,
      sections: isJa ? SECTIONS : SECTIONS.map((s) => ({ ...s, ...ZH_SECTIONS[s.id] })),
      facts: isJa ? RACE_FACTS : ZH_FACTS,
      glossary: isJa ? GLOSSARY : GLOSSARY.map((g) => ({ ...g, ...ZH_GLOSSARY[g.term] })),
      history: isJa ? HISTORY : HISTORY.map((h) => ({ ...h, ...ZH_HISTORY[h.year] })),
      faq: isJa ? FAQ : ZH_FAQ,
      slots: isJa ? TEAM_SLOTS : TEAM_SLOTS.map((s) => ({ ...s, ...ZH_SLOTS[s.title] })),
      flow: isJa ? FLOW : ZH_FLOW,
    }
  }, [lang, setLang])
}
