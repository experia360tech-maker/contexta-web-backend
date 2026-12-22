export function NewBadge({ publishedAt }: { publishedAt: string }) {
  const age = Date.now() - Date.parse(publishedAt)
  if (!(age >= 0 && age < 86_400_000)) return null
  return <span className="cx-new-badge">NEW</span>
}
