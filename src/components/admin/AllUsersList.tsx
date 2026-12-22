import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { ListViewServerProps, Where } from 'payload'
import { formatAdminURL } from 'payload/shared'
import AllUsersListLayout from './AllUsersListLayout'

const pageSize = 25
const collections = ['users', 'app-users'] as const
type AccountCollection = (typeof collections)[number]

function readCursor(value: unknown) {
  if (typeof value !== 'string') return
  const match = /^(users|app-users):([a-f0-9]{24})$/.exec(value)
  if (match) return { collection: match[1] as AccountCollection, id: match[2] }
}

export default async function AllUsersList(props: ListViewServerProps) {
  const { hasCreatePermission, newDocumentURL, payload, searchParams, user } = props
  if (user?.collection !== 'users') return null

  const nativeList = {
    AfterList: props.AfterList,
    AfterListTable: props.AfterListTable,
    BeforeList: props.BeforeList,
    BeforeListTable: props.BeforeListTable,
    Description: props.Description,
    Table: props.Table,
    collectionSlug: props.collectionSlug,
    columnState: props.columnState,
    disableBulkDelete: props.disableBulkDelete,
    disableBulkEdit: props.disableBulkEdit,
    disableQueryPresets: props.disableQueryPresets,
    enableRowSelections: props.enableRowSelections,
    hasCreatePermission,
    hasDeletePermission: props.hasDeletePermission,
    hasTrashPermission: props.hasTrashPermission,
    listMenuItems: props.listMenuItems,
    listPreferences: props.listPreferences,
    newDocumentURL,
    queryPreset: props.queryPreset,
    queryPresetPermissions: props.queryPresetPermissions,
    renderedFilters: props.renderedFilters,
    resolvedFilterOptions: props.resolvedFilterOptions,
    viewType: props.viewType,
  }
  const staffOnly = user.role !== 'admin' || props.viewType === 'trash' || searchParams?.accounts === 'staff'
  if (staffOnly) return <AllUsersListLayout nativeList={nativeList} staffOnly />

  const search = typeof searchParams?.q === 'string' ? searchParams.q.trim().slice(0, 100) : ''
  const cursor = readCursor(searchParams?.after)
  const listURL = formatAdminURL({
    adminRoute: payload.config.routes.admin,
    path: '/collections/users',
  })
  function pageURL(after?: string) {
    const query = new URLSearchParams()
    if (search) query.set('q', search)
    if (after) query.set('after', after)
    return query.size ? `${listURL}?${query}` : listURL
  }

  const results = await Promise.all(
    collections.map(async (collection) => {
      const conditions: Where[] = []
      if (search) {
        conditions.push({ or: [{ name: { contains: search } }, { email: { contains: search } }] })
      }
      if (cursor) {
        // Staff sorts ahead of mobile for the same ID.
        conditions.push({
          id: collection === 'app-users' && cursor.collection === 'users'
            ? { less_than_equal: cursor.id }
            : { less_than: cursor.id },
        })
      }
      const result = await payload.find({
        collection,
        user,
        overrideAccess: false,
        where: conditions.length ? { and: conditions } : undefined,
        sort: '-id',
        limit: pageSize + 1,
        pagination: false,
        depth: 0,
        select: { email: true, name: true },
      })
      return result.docs.map(({ id, email, name }) => ({ collection, id, email, name }))
    }),
  )
  const accounts = results.flat().sort((a, b) => {
    if (a.id !== b.id) return a.id < b.id ? 1 : -1
    return collections.indexOf(a.collection) - collections.indexOf(b.collection)
  })
  const page = accounts.slice(0, pageSize)
  const last = page.at(-1)

  return (
    <AllUsersListLayout nativeList={nativeList}>
      <Gutter className="collection-list__wrap all-users-list">
        <div className="list-header list-header__title-and-actions">
          <h1 className="list-header__title">Users</h1>
          <div className="all-users-list__actions">
            <Link href={`${listURL}?accounts=staff`}>Manage staff</Link>
            {hasCreatePermission && <Link href={newDocumentURL}>Add staff user</Link>}
          </div>
        </div>
        <form action={listURL} className="all-users-list__actions">
          <input aria-label="Search by name or email" defaultValue={search} name="q" placeholder="Search name or email" type="search" />
          <button type="submit">Search</button>
        </form>
        {page.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Account type</th>
                </tr>
              </thead>
              <tbody>
                {page.map(({ collection, id, email, name }) => (
                  <tr key={`${collection}:${id}`}>
                    <td>{name || '—'}</td>
                    <td>{collection === 'users' ? <Link href={`${listURL}/${id}`}>{email}</Link> : email}</td>
                    <td>{collection === 'users' ? 'Staff' : 'Mobile'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No matching users.</p>
        )}
        <nav aria-label="Users pagination" className="all-users-list__actions">
          {cursor && <Link href={pageURL()}>First page</Link>}
          {last && accounts.length > pageSize && (
            <Link href={pageURL(`${last.collection}:${last.id}`)}>Next page</Link>
          )}
        </nav>
      </Gutter>
    </AllUsersListLayout>
  )
}
