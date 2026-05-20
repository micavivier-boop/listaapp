"use client"

import { useState } from "react"
import { X, Music } from "lucide-react"

interface AddSongModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (song: { title: string; author?: string; lyrics: string }) => void
}

export function AddSongModal({ isOpen, onClose, onAdd }: AddSongModalProps) {
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [lyrics, setLyrics] = useState("")

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !lyrics.trim()) return

    onAdd({
      title: title.trim(),
      author: author.trim() || undefined,
      lyrics: lyrics.trim(),
    })

    setTitle("")
    setAuthor("")
    setLyrics("")
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-lg rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Music className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-lg text-foreground">
              Agregar Cancion
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-muted rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4">
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Titulo *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nombre de la cancion"
              className="w-full px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>
          <div>
            <label
              htmlFor="author"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Autor
            </label>
            <input
              id="author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Nombre del autor (opcional)"
              className="w-full px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div>
            <label
              htmlFor="lyrics"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Letra *
            </label>
            <textarea
              id="lyrics"
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              placeholder="Escribe la letra de la cancion aqui..."
              rows={8}
              className="w-full px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary resize-none text-foreground placeholder:text-muted-foreground"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:opacity-90 transition-opacity"
          >
            Guardar Cancion
          </button>
        </form>
      </div>
    </div>
  )
}
