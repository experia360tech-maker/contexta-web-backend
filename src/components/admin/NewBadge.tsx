export function NewBadge({ publishedAt }: { publishedAt: string }) {
  const age = Date.now() - Date.parse(publishedAt)
  if (!(age >= 0 && age < 86_400_000)) return null
  return (
    <span style={{ background: '#EAF6F0', color: '#176344', borderRadius: 6, padding: '2px 6px', fontSize: 11, fontWeight: 700, marginRight: 6 }}>
      NEW
    </span>
  )
}
