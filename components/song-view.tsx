"use client"

import { ArrowLeft, Trash2, Plus, Edit3, Save, X, Music } from "lucide-react"
import type { Song, Setlist } from "@/lib/types"
import { useState, useEffect } from "react"

interface SongViewProps {
  song: Song
  onBack: () => void
  onDelete: (id: string) => void
  onUpdate: (id: string, updates: Partial<Omit<Song, "id" | "createdAt">>) => void
  setlists: Setlist[]
  onAddToSetlist: (setlistId: string, songId: string) => void
  onViewChords: () => void
}

export function SongView({
  song,
  onBack,
  onDelete,
  onUpdate,
  setlists,
  onAddToSetlist,
  onViewChords,
}: SongViewProps) {
  const [showSetlistMenu, setShowSetlistMenu] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(song.title)
  const [editAuthor, setEditAuthor] = useState(song.author || "")
  const [editLyrics, setEditLyrics] = useState(song.lyrics)

  useEffect(() => {
    setEditTitle(song.title)
    setEditAuthor(song.author || "")
    setEditLyrics(song.lyrics)
  }, [song])

  const handleDelete = () => {
    if (confirm("Estas seguro de eliminar esta cancion?")) {
      onDelete(song.id)
      onBack()
    }
  }

  const handleSave = () => {
    if (!editTitle.trim() || !editLyrics.trim()) return
    onUpdate(song.id, {
      title: editTitle.trim(),
      author: editAuthor.trim() || undefined,
      lyrics: editLyrics.trim(),
    })
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditTitle(song.title)
    setEditAuthor(song.author || "")
    setEditLyrics(song.lyrics)
    setIsEditing(false)
  }

  const availableSetlists = setlists.filter(
    (setlist) => !setlist.songIds.includes(song.id)
  )

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 bg-card border-b border-border z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="p-2 text-secondary-foreground bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
                  title="Guardar cambios"
                >
                  <Save className="w-5 h-5" />
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors"
                  title="Cancelar"
                >
                  <X className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={onViewChords}
                  className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                  title="Ver notas"
                >
                  <Music className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                  title="Editar letra"
                >
                  <Edit3 className="w-5 h-5" />
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowSetlistMenu(!showSetlistMenu)}
                    className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                    title="Agregar a lista"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                  {showSetlistMenu && (
                    <div className="absolute right-0 top-full mt-2 bg-card border border-border rounded-lg shadow-lg py-2 min-w-48 z-20">
                      {availableSetlists.length === 0 ? (
                        <p className="px-4 py-2 text-sm text-muted-foreground">
                          No hay listas disponibles
                        </p>
                      ) : (
                        availableSetlists.map((setlist) => (
                          <button
                            key={setlist.id}
                            onClick={() => {
                              onAddToSetlist(setlist.id, song.id)
                              setShowSetlistMenu(false)
                            }}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-muted transition-colors text-foreground"
                          >
                            {setlist.name}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
                <button
                  onClick={handleDelete}
                  className="p-2 text-destructive hover:bg-destructive/10 rounded-full transition-colors"
                  title="Eliminar cancion"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {isEditing ? (
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="edit-title" className="block text-sm font-medium text-foreground mb-1">
                Titulo
              </label>
              <input
                id="edit-title"
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground"
              />
            </div>
            <div>
              <label htmlFor="edit-author" className="block text-sm font-medium text-foreground mb-1">
                Autor (opcional)
              </label>
              <input
                id="edit-author"
                type="text"
                value={editAuthor}
                onChange={(e) => setEditAuthor(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground"
              />
            </div>
            <div>
              <label htmlFor="edit-lyrics" className="block text-sm font-medium text-foreground mb-1">
                Letra
              </label>
              <textarea
                id="edit-lyrics"
                value={editLyrics}
                onChange={(e) => setEditLyrics(e.target.value)}
                rows={20}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground resize-none"
              />
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {song.title}
            </h1>
            {song.author && (
              <p className="text-muted-foreground mb-8">{song.author}</p>
            )}
            <div className="relative bg-card rounded-xl p-6 shadow-sm border border-border">



              <pre className="whitespace-pre-wrap font-sans text-foreground leading-relaxed">
                {song.lyrics}
              </pre>
            </div>
          </>
        )}
      </main>
      <button
        onClick={onBack}
        className="fixed bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-xl hover:scale-110 transition-all z-50"
      >
        <ArrowLeft className="w-6 h-6" />
      </button>
    </div>
  )
}
