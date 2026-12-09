import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const getClient = () => getPayload({ config: configPromise })

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export const intParam = (v: string | null, fallback: number, max = 100) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), max) : fallback
}
