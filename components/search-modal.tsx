"use client"

import { useState } from "react"
import { Search, X } from "lucide-react"
import type { Song } from "@/lib/types"


const normalizeText = (text: string) => {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

interface SearchModalProps {
  isOpen: boolean
  onClose: () => void
  songs: Song[]
  onSelectSong: (song: Song) => void
}

export function SearchModal({
  isOpen,
  onClose,
  songs,
  onSelectSong,
}: SearchModalProps) {
  const [query, setQuery] = useState("")

  if (!isOpen) return null

  const filteredSongs = query
  ? songs.filter((song) => {
      const searchWords = normalizeText(query)
        .split(" ")
        .filter(Boolean)

      const title = normalizeText(song.title)
      const author = normalizeText(song.author || "")
      const lyrics = normalizeText(song.lyrics)

      return searchWords.every(
        (word) =>
          title.split(" ").some((w) => w.startsWith(word)) ||
          author.split(" ").some((w) => w.startsWith(word)) ||
          lyrics.includes(word)
      )
    })
  : songs

  return (
    <div className="fixed inset-0 bg-foreground/50 z-50 flex items-start justify-center pt-20">
      <div className="bg-card w-full max-w-lg mx-4 rounded-xl shadow-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar canciones..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
            <button
              onClick={onClose}
              className="p-1 hover:bg-muted rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
        <div className="max-h-96 overflow-y-auto">
          {filteredSongs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No se encontraron canciones
            </div>
          ) : (
            <ul>
              {filteredSongs.map((song) => (
                <li key={song.id}>
                  <button
                    onClick={() => {
                      onSelectSong(song)
                      onClose()
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-muted transition-colors border-b border-border last:border-b-0"
                  >
                    <p className="font-medium text-foreground">{song.title}</p>
                    {song.author && (
                      <p className="text-sm text-muted-foreground">
                        {song.author}
                      </p>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
