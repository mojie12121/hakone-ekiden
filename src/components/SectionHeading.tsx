type Props = {
  title: string
  en: string
}

export default function SectionHeading({ title, en }: Props) {
  return (
    <div className="sec-title">
      <h2>{title}</h2>
      <span className="sec-title__en">{en}</span>
    </div>
  )
}
