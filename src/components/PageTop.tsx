import { useEffect, useState } from 'react'
import { useContent } from '../i18n/useContent'

export default function PageTop() {
  const { ui } = useContent()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <a
      className={`pagetop ${show ? 'is-show' : ''}`}
      href="#top"
      aria-label={ui.pagetop}
    >
      <span aria-hidden="true">▲</span>
      {ui.pagetop}
    </a>
  )
}
