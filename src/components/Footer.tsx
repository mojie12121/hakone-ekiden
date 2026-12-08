import { useContent } from '../i18n/useContent'

const FOOTER_HREFS = [
  ['#about', '#teams', '#entry', '#faq'],
  ['#course', '#sections', '#course', '#course'],
  ['#pace', '#glossary', '#course', '#sections'],
  ['#top', '#top', '#top', '#top'],
]

export default function Footer() {
  const { ui } = useContent()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cols">
          {ui.footer.cols.map((col, i) => (
            <div className="footer__col" key={col.title}>
              <h3>{col.title}</h3>
              <ul>
                {col.links.map((label, j) => (
                  <li key={label}>
                    <a href={FOOTER_HREFS[i][j]}>{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer__note">
          <p>{ui.footer.note}</p>
        </div>
      </div>

      <div className="footer__copy">
        <span>{ui.footer.copyright}</span>
      </div>
    </footer>
  )
}
