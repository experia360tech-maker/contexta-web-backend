import type { MongooseAdapter } from '@payloadcms/db-mongodb'
import type { Payload } from 'payload'
import { randomUUID } from 'node:crypto'
import type { ReadType } from './items'
import { toQuiz } from './mappers'

export const intervals = [1, 3, 7, 15, 30] as const

// Calendar days in India, independent of the server's local timezone.
export function revisionDate(now: Date, days = 0) {
  return new Date(now.getTime() + 330 * 60_000 + days * 86_400_000).toISOString().slice(0, 10)
}

type Target =
  { itemType: ReadType; itemId: string } | { itemType: 'question'; itemId: string; quizId: string }
export type Card = Target & {
  _id: string
  userId: string
  dueDate: string | null
  stage: number
  priority: boolean
  attempts: number
  successes: number
  reviewId: string
}

const indexes = new WeakMap<object, Promise<unknown>>()

export async function revisionStore(payload: Payload) {
  const db = (payload.db as unknown as MongooseAdapter).collections.reads.db.db
  if (!db) throw new Error('Revision database unavailable')
  const store = db.collection<Card>('smart-revisions')
  if (!indexes.has(db)) {
    indexes.set(
      db,
      store
        .createIndexes([
          { key: { userId: 1, priority: -1, dueDate: 1, _id: 1 } },
          { key: { userId: 1, reviewId: 1 } },
        ])
        .catch((error) => {
          indexes.delete(db)
          throw error
        }),
    )
  }
  await indexes.get(db)
  return store
}

export function newCard(userId: string, target: Target, now: Date): Card {
  const missed = target.itemType === 'question'
  return {
    ...target,
    _id: JSON.stringify([userId, target.itemType, missed ? target.quizId : '', target.itemId]),
    userId,
    reviewId: randomUUID(),
    attempts: 0,
    successes: 0,
    stage: missed ? -1 : 0,
    priority: missed,
    dueDate: revisionDate(now, missed ? 0 : 1),
  }
}

export async function enroll(payload: Payload, userId: string, target: Target) {
  const card = newCard(userId, target, new Date())
  const store = await revisionStore(payload)
  // Reopening an article must never reset the learner's progress.
  await store.updateOne({ _id: card._id }, { $setOnInsert: card }, { upsert: true })
  if (target.itemType === 'question') {
    // Another miss revives even a completed question, preserving past scores.
    await store.updateOne(
      { _id: card._id, stage: { $ne: -1 } },
      {
        $set: {
          stage: -1,
          priority: true,
          dueDate: card.dueDate,
          reviewId: card.reviewId,
        },
      },
    )
  }
}

export function nextReview(stage: number, remembered: boolean, now: Date) {
  const next = remembered ? stage + 1 : 0
  return {
    stage: next,
    priority: !remembered,
    dueDate: next >= intervals.length ? null : revisionDate(now, intervals[next]),
  }
}

export function retention(successes: number, attempts: number) {
  return attempts ? Math.round((100 * successes) / attempts) : null
}

// Batch lookups keep unavailable or unpublished articles out of the queue.
export async function resolveCards(payload: Payload, cards: Card[]) {
  const ids = (type: ReadType) => cards.filter((c) => c.itemType === type).map((c) => c.itemId)
  const knapps = ids('knapp')
  const affairs = ids('current-affair')
  const quizzes = [...new Set(cards.flatMap((c) => (c.itemType === 'question' ? [c.quizId] : [])))]
  const [k, a, q] = await Promise.all([
    knapps.length
      ? payload.find({
          collection: 'knapps',
          where: { id: { in: knapps }, status: { equals: 'published' } },
          select: { title: true },
          depth: 0,
          pagination: false,
        })
      : null,
    affairs.length
      ? payload.find({
          collection: 'current-affairs',
          where: { id: { in: affairs }, status: { equals: 'published' } },
          select: { title: true },
          depth: 0,
          pagination: false,
        })
      : null,
    quizzes.length
      ? payload.find({
          collection: 'quizzes',
          where: { id: { in: quizzes } },
          depth: 0,
          pagination: false,
        })
      : null,
  ])
  const questions = new Map(q?.docs.map((quiz) => [quiz.id, toQuiz(quiz).questions]))
  return cards.map((card) => {
    if (card.itemType === 'question') {
      const question = questions.get(card.quizId)?.find((item) => item.id === card.itemId)
      return question ? { question } : null
    }
    const article = (card.itemType === 'knapp' ? k : a)?.docs.find(
      (item) => item.id === card.itemId,
    )
    return article ? { title: article.title } : null
  })
}
