import { describe, expect, it } from 'vitest'
import { articles } from '@/content/articles'
import { privacy, terms } from '@/content/legal'
import { programBySlug, programKeys, programs } from '@/content/programs'
import { CREDIT_PRODUCTS } from '@/lib/stripe/config'
import en from '@/messages/en.json'
import ja from '@/messages/ja.json'

function keys(value: unknown, path = ''): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`]
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`))
  return [path]
}

describe('site copy', () => {
  it('has the same keys in Japanese and English', () => {
    expect(keys(en).sort()).toEqual(keys(ja).sort())
  })

  it('shows the tutor lesson price that is charged', () => {
    const price = `¥${CREDIT_PRODUCTS.lesson_certified.price.toLocaleString('ja-JP')}`
    expect(ja.site.programs.items.tutor.price).toContain(price)
    expect(ja.site.timetable.rows.single.price).toBe(price)
    expect(ja.tutorsPage.price.amount).toBe(price)
  })
})

describe('site content', () => {
  it('finds every program by its address', () => {
    for (const key of programKeys) expect(programBySlug(programs[key].slug)).toBe(key)
  })

  it('has unique article addresses, with matching sections in both languages', () => {
    expect(new Set(articles.map((article) => article.slug)).size).toBe(articles.length)
    for (const { text } of articles) {
      expect(text.en.sections.map((section) => section.phrases?.length)).toEqual(text.ja.sections.map((section) => section.phrases?.length))
    }
  })

  it('covers the same legal points in both languages', () => {
    for (const page of [privacy, terms]) {
      expect(page.en.map((section) => section.list?.length)).toEqual(page.ja.map((section) => section.list?.length))
    }
  })
})
