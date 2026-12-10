export default function CollectionFormHeading({
  title,
  primary,
}: {
  title: string
  primary: boolean
}) {
  return (
    <div
      className={`collection-form-card-heading${primary ? ' collection-form-primary-heading' : ''}`}
    >
      <h2>{title}</h2>
    </div>
  )
}
