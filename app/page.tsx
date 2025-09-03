"use client"

import type React from "react"

import { useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type OpenLibraryDoc = {
  key: string
  title: string
  author_name?: string[]
  first_publish_year?: number
  cover_i?: number
  isbn?: string[]
}

type OpenLibraryResponse = {
  numFound: number
  start: number
  docs: OpenLibraryDoc[]
}

const fetcher = async (url: string) => {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Network error: ${res.status}`)
  }
  return res.json()
}

function buildSearchUrl(params: {
  title: string
  author?: string
  subject?: string
  page: number
}) {
  const base = "https://openlibrary.org/search.json"
  const qs = new URLSearchParams()
  qs.set("title", params.title)
  if (params.author) qs.set("author", params.author)
  if (params.subject) qs.set("subject", params.subject)
  // Open Library supports page param
  qs.set("page", String(params.page))
  return `${base}?${qs.toString()}`
}

function CoverImage({ doc }: { doc: OpenLibraryDoc }) {
  const src = doc.cover_i
    ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
    : `/placeholder.svg?height=180&width=120&query=missing%20book%20cover`
  const alt = doc.title ? `${doc.title} cover` : "Book cover"
  return (
    <img
      src={src || "/placeholder.svg"}
      alt={alt}
      className="h-44 w-auto rounded border border-gray-200 object-cover"
      loading="lazy"
    />
  )
}

function BookCard({ doc }: { doc: OpenLibraryDoc }) {
  const authors = doc.author_name?.join(", ")
  const year = doc.first_publish_year
  const href = `https://openlibrary.org${doc.key}`
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row gap-4">
        <CoverImage doc={doc} />
        <div className="min-w-0">
          <CardTitle className="text-pretty text-base leading-6">
            <a href={href} target="_blank" rel="noreferrer" className="hover:underline">
              {doc.title}
            </a>
          </CardTitle>
          {authors && <p className="mt-1 text-sm text-gray-600">{authors}</p>}
          {year && <p className="text-sm text-gray-500">First published: {year}</p>}
        </div>
      </CardHeader>
      <CardContent className="mt-auto">
        {/* Reserved for future details like subjects, edition count, etc. */}
      </CardContent>
    </Card>
  )
}

function Pagination({
  page,
  setPage,
  total,
  start,
  pageSize,
}: {
  page: number
  setPage: (n: number) => void
  total: number
  start: number
  pageSize: number
}) {
  const canPrev = page > 1
  // Open Library returns numFound and start; page size is inferred by docs.length
  const canNext = start + pageSize < total

  return (
    <div className="flex items-center justify-between gap-4">
      <Button variant="outline" onClick={() => setPage(page - 1)} disabled={!canPrev} aria-disabled={!canPrev}>
        Previous
      </Button>
      <p className="text-sm text-gray-600">
        Page {page} • Showing {Math.min(start + 1, total)}–{Math.min(start + pageSize, total)} of{" "}
        {total.toLocaleString()}
      </p>
      <Button onClick={() => setPage(page + 1)} disabled={!canNext} aria-disabled={!canNext}>
        Next
      </Button>
    </div>
  )
}

export default function Page() {
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [subject, setSubject] = useState("")

  const [query, setQuery] = useState<{ title: string; author?: string; subject?: string } | null>(null)
  const [page, setPage] = useState(1)

  const url = query ? buildSearchUrl({ title: query.title, author: query.author, subject: query.subject, page }) : null

  const { data, error, isLoading } = useSWR<OpenLibraryResponse>(url, fetcher, {
    revalidateOnFocus: false,
    keepPreviousData: true,
  })

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setPage(1)
    setQuery({
      title: title.trim(),
      author: author.trim() || undefined,
      subject: subject.trim() || undefined,
    })
  }

  const docs = data?.docs ?? []
  const pageSize = docs.length
  const total = data?.numFound ?? 0
  const start = data?.start ?? 0

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold text-balance">Book Finder</h1>
        <p className="mt-2 text-gray-600">Search Open Library by title, with optional author and subject filters.</p>
      </header>

      <section aria-labelledby="search-heading" className="mb-6">
        <h2 id="search-heading" className="sr-only">
          Search books
        </h2>
        <form onSubmit={onSubmit} className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label htmlFor="title" className="mb-1 block text-sm font-medium">
              Title <span className="text-blue-600">*</span>
            </label>
            <Input
              id="title"
              placeholder="e.g., The Hobbit"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-required
            />
          </div>
          <div className="flex-1">
            <label htmlFor="author" className="mb-1 block text-sm font-medium">
              Author
            </label>
            <Input
              id="author"
              placeholder="e.g., J. R. R. Tolkien"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>
          <div className="flex-1">
            <label htmlFor="subject" className="mb-1 block text-sm font-medium">
              Subject
            </label>
            <Input
              id="subject"
              placeholder="e.g., Fantasy"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="md:w-40">
            <Button type="submit" className="w-full">
              Search
            </Button>
          </div>
        </form>
        <p className="mt-2 text-sm text-gray-600">Tip: Start with a title, then narrow by author or subject.</p>
      </section>

      <section aria-live="polite" className="space-y-4">
        {!query && (
          <Card>
            <CardContent className="py-6">
              <p className="text-gray-700">Enter a title to begin searching Open Library.</p>
            </CardContent>
          </Card>
        )}

        {isLoading && query && (
          <Card>
            <CardContent className="py-6">
              <p className="text-gray-700">Loading results…</p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card>
            <CardContent className="py-6">
              <p className="text-red-600">Something went wrong fetching results. Please try again.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && query && !error && total === 0 && (
          <Card>
            <CardContent className="py-6">
              <p className="text-gray-700">No results found. Try adjusting your search terms.</p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && docs.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Found {total.toLocaleString()} results</p>
              <Pagination page={page} setPage={setPage} total={total} start={start} pageSize={pageSize} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {docs.map((doc) => (
                <BookCard key={doc.key} doc={doc} />
              ))}
            </div>

            <div className="mt-4">
              <Pagination page={page} setPage={setPage} total={total} start={start} pageSize={pageSize} />
            </div>
          </>
        )}
      </section>

      <footer className="mt-10 border-t border-gray-200 pt-6">
        <p className="text-sm text-gray-600">
          Data from{" "}
          <a
            className="text-blue-600 hover:underline"
            href="https://openlibrary.org/developers/api"
            target="_blank"
            rel="noreferrer"
          >
            Open Library
          </a>
          . This app uses a simple, responsive UI and handles loading, empty, and error states.
        </p>
      </footer>
    </main>
  )
}
