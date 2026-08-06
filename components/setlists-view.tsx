"use client"

import { useState } from "react"
import {
  ArrowLeft,
  Plus,
  Share2,
  RefreshCw,
  Trash2,
  ChevronRight,
  ChevronLeft,
  ListMusic,
  X,
  Search,
  ChevronUp,
  ChevronDown,
  Edit3,
  Save,
  Music,
} from "lucide-react"
import type { Song, Setlist } from "@/lib/types"

interface SetlistsViewProps {
  setlists: Setlist[]
  songs: Song[]
  onBack: () => void
  onCreate: (name: string) => void
  onDelete: (id: string) => void
  onSelectSong: (song: Song) => void
  onRemoveSongFromSetlist: (setlistId: string, songId: string) => void
  onAddSongToSetlist: (setlistId: string, songId: string) => void
  onReorderSongs: (setlistId: string, fromIndex: number, toIndex: number) => void
  onUpdateSong: (id: string, updates: Partial<Omit<Song, "id" | "createdAt">>) => void
  onDeleteSong: (id: string) => void
  refreshData: () => Promise<void>
}

export function SetlistsView({
  setlists,
  songs,
  onBack,
  onCreate,
  onDelete,
  onRemoveSongFromSetlist,
  onAddSongToSetlist,
  onReorderSongs,
  onUpdateSong,
  onDeleteSong,
  refreshData,
}: SetlistsViewProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newName, setNewName] = useState("")
  const [expandedSetlist, setExpandedSetlist] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [showAddSongModal, setShowAddSongModal] = useState<string | null>(null)
  const [addSongSearch, setAddSongSearch] = useState("")
  const [viewingSong, setViewingSong] = useState<{ song: Song; fromSetlistId: string } | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState("")
  const [editAuthor, setEditAuthor] = useState("")
  const [editLyrics, setEditLyrics] = useState("")
  const [showSetlistMenuInSongView, setShowSetlistMenuInSongView] = useState(false)
  const [showChords, setShowChords] = useState(false)
  const [editChords, setEditChords] = useState("")
  const [isEditingChords, setIsEditingChords] = useState(false)

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    onCreate(newName.trim())
    setNewName("")
    setShowCreateForm(false)
  }

  const getSongById = (id: string) => songs.find((s) => s.id === id)

  const filteredSetlists = setlists.filter((setlist) =>
    setlist.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getAvailableSongsForSetlist = (setlist: Setlist) => {
    const availableSongs = songs.filter((song) => !setlist.songIds.includes(song.id))
    if (!addSongSearch.trim()) return availableSongs
    return availableSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(addSongSearch.toLowerCase()) ||
        song.author?.toLowerCase().includes(addSongSearch.toLowerCase())
    )
  }

  const handleMoveUp = (setlistId: string, index: number) => {
    if (index > 0) {
      onReorderSongs(setlistId, index, index - 1)
    }
  }

  const handleMoveDown = (setlistId: string, index: number, totalSongs: number) => {
    if (index < totalSongs - 1) {
      onReorderSongs(setlistId, index, index + 1)
    }
  }

  const handleViewSong = (song: Song, setlistId: string) => {
    setViewingSong({ song, fromSetlistId: setlistId })
    setEditTitle(song.title)
    setEditAuthor(song.author || "")
    setEditLyrics(song.lyrics)
    setEditChords(song.chords || song.lyrics)
    setIsEditing(false)
    setShowChords(false)
    setIsEditingChords(false)
  }

  const handleBackFromSong = () => {
    if (showChords) {
      setShowChords(false)
      setIsEditingChords(false)
      return
    }
    setViewingSong(null)
    setIsEditing(false)
    setShowSetlistMenuInSongView(false)
  }

  const handleSaveEdit = () => {
    if (!viewingSong || !editTitle.trim() || !editLyrics.trim()) return
    onUpdateSong(viewingSong.song.id, {
      title: editTitle.trim(),
      author: editAuthor.trim() || undefined,
      lyrics: editLyrics.trim(),
    })
    setViewingSong({
      ...viewingSong,
      song: {
        ...viewingSong.song,
        title: editTitle.trim(),
        author: editAuthor.trim() || undefined,
        lyrics: editLyrics.trim(),
      },
    })
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    if (!viewingSong) return
    setEditTitle(viewingSong.song.title)
    setEditAuthor(viewingSong.song.author || "")
    setEditLyrics(viewingSong.song.lyrics)
    setIsEditing(false)
  }

  const handleDeleteFromSongView = () => {
    if (!viewingSong) return

    if (viewingSong.fromSetlistId) {
      onRemoveSongFromSetlist(
        viewingSong.fromSetlistId,
        viewingSong.song.id
      )

      setViewingSong(null)
      return
    }

    if (confirm("¿Estás seguro de eliminar esta canción?")) {
      onDeleteSong(viewingSong.song.id)
      setViewingSong(null)
    }
  }

  const handleSaveChords = () => {
    if (!viewingSong) return
    onUpdateSong(viewingSong.song.id, { chords: editChords })
    setViewingSong({
      ...viewingSong,
      song: { ...viewingSong.song, chords: editChords },
    })
    setIsEditingChords(false)
  }

  const handleCancelChordsEdit = () => {
    if (!viewingSong) return
    setEditChords(viewingSong.song.chords || viewingSong.song.lyrics)
    setIsEditingChords(false)
  }

  // Parse lyrics with chords in format [Chord]word
  const parseChordedLyrics = (text: string) => {
    const lines = text.split("\n")
    return lines.map((line, lineIndex) => {
      const parts: { type: "chord" | "text"; content: string }[] = []
      const regex = /\[([^\]]+)\]/g
      let lastIndex = 0
      let match

      while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push({ type: "text", content: line.slice(lastIndex, match.index) })
        }
        parts.push({ type: "chord", content: match[1] })
        lastIndex = regex.lastIndex
      }

      if (lastIndex < line.length) {
        parts.push({ type: "text", content: line.slice(lastIndex) })
      }

      if (parts.length === 0) {
        parts.push({ type: "text", content: "" })
      }

      return { lineIndex, parts }
    })
  }

  const getCurrentSetlistSongs = () => {
    if (!viewingSong) return []
    const setlist = setlists.find((s) => s.id === viewingSong.fromSetlistId)
    if (!setlist) return []
    return setlist.songIds.map((id) => getSongById(id)).filter((s): s is Song => s !== undefined)
  }

  const getCurrentSongIndex = () => {
    if (!viewingSong) return -1
    const setlistSongs = getCurrentSetlistSongs()
    return setlistSongs.findIndex((s) => s.id === viewingSong.song.id)
  }

  const handleNextSong = () => {
    if (!viewingSong) return
    const setlistSongs = getCurrentSetlistSongs()
    const currentIndex = getCurrentSongIndex()
    if (currentIndex < setlistSongs.length - 1) {
      const nextSong = setlistSongs[currentIndex + 1]
      setViewingSong({ song: nextSong, fromSetlistId: viewingSong.fromSetlistId })
      setEditTitle(nextSong.title)
      setEditAuthor(nextSong.author || "")
      setEditLyrics(nextSong.lyrics)
      setEditChords(nextSong.chords || nextSong.lyrics)
      setIsEditing(false)
      setShowSetlistMenuInSongView(false)
      setShowChords(false)
      setIsEditingChords(false)
    }
  }

  const handlePrevSong = () => {
    if (!viewingSong) return
    const setlistSongs = getCurrentSetlistSongs()
    const currentIndex = getCurrentSongIndex()
    if (currentIndex > 0) {
      const prevSong = setlistSongs[currentIndex - 1]
      setViewingSong({ song: prevSong, fromSetlistId: viewingSong.fromSetlistId })
      setEditTitle(prevSong.title)
      setEditAuthor(prevSong.author || "")
      setEditLyrics(prevSong.lyrics)
      setEditChords(prevSong.chords || prevSong.lyrics)
      setIsEditing(false)
      setShowSetlistMenuInSongView(false)
      setShowChords(false)
      setIsEditingChords(false)
    }
  }

  // Song view inside setlist
  if (viewingSong) {
    const availableSetlists = setlists.filter(
      (setlist) => !setlist.songIds.includes(viewingSong.song.id)
    )
    const setlistSongs = getCurrentSetlistSongs()
    const currentIndex = getCurrentSongIndex()
    const hasPrev = currentIndex > 0
    const hasNext = currentIndex < setlistSongs.length - 1

    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 bg-card border-b border-border z-10">
          <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
            <button
              onClick={handleBackFromSong}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>{showChords ? "Volver a letra" : "Volver a la lista"}</span>
            </button>
            <div className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSaveEdit}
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
              ) : showChords ? (
                <>
                  {isEditingChords ? (
                    <>
                      <button
                        onClick={handleSaveChords}
                        className="p-2 text-secondary-foreground bg-secondary hover:bg-secondary/80 rounded-full transition-colors"
                        title="Guardar acordes"
                      >
                        <Save className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleCancelChordsEdit}
                        className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors"
                        title="Cancelar"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setIsEditingChords(true)}
                      className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                      title="Editar acordes"
                    >
                      <Edit3 className="w-5 h-5" />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={() => setShowChords(true)}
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
                      onClick={() => setShowSetlistMenuInSongView(!showSetlistMenuInSongView)}
                      className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                      title="Agregar a lista"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                    {showSetlistMenuInSongView && (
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
                                onAddSongToSetlist(setlist.id, viewingSong.song.id)
                                setShowSetlistMenuInSongView(false)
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
                    onClick={handleDeleteFromSongView}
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
          ) : showChords ? (
            <>
              <h1 className="text-2xl font-bold text-foreground mb-2">
                {viewingSong.song.title}
              </h1>
              {viewingSong.song.author && (
                <p className="text-muted-foreground mb-4">{viewingSong.song.author}</p>
              )}
              {isEditingChords ? (
                <div className="flex flex-col gap-4">
                  <div className="bg-accent/20 border border-accent/30 rounded-lg p-4">
                    <p className="text-sm text-foreground mb-2 font-medium">
                      Instrucciones para agregar acordes:
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Escribe los acordes entre corchetes antes de la palabra donde va el acorde.
                      <br />
                      Ejemplo: <code className="bg-muted px-1 rounded">[Am]Abre mis [G]ojos</code>
                    </p>
                  </div>
                  <textarea
                    value={editChords}
                    onChange={(e) => setEditChords(e.target.value)}
                    rows={25}
                    className="w-full px-4 py-3 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground font-mono text-sm resize-none"
                    placeholder="[Am]Abre mis [G]ojos, oh [C]Cristo..."
                  />
                </div>
              ) : (
                <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                  <div className="font-sans text-foreground leading-loose">
                    {parseChordedLyrics(viewingSong.song.chords || viewingSong.song.lyrics).map((line, idx) => (
                      <div key={idx} className="min-h-[1.5em]">
                        {line.parts.map((part, partIdx) => {
                          if (part.type === "chord") {
                            return (
                              <span key={partIdx} className="relative inline">
                                <span className="absolute -top-5 left-0 text-primary font-bold text-sm whitespace-nowrap">
                                  {part.content}
                                </span>
                              </span>
                            )
                          }
                          return <span key={partIdx}>{part.content}</span>
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation between songs */}
              {!isEditingChords && (
                <div className="flex items-center justify-between mt-8">
                  <button
                    onClick={handlePrevSong}
                    disabled={!hasPrev}
                    className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-foreground hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Anterior</span>
                  </button>
                  <span className="text-sm text-muted-foreground">
                    {currentIndex + 1} / {setlistSongs.length}
                  </span>
                  <button
                    onClick={handleNextSong}
                    disabled={!hasNext}
                    className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-foreground hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <span>Siguiente</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <button
                onClick={handleBackFromSong}
                className="fixed bottom-6 right-6 bg-primary text-white p-4 rounded-full shadow-xl hover:scale-110 transition-all z-50"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h1 className="text-2xl font-bold text-foreground mb-2">
                {viewingSong.song.title}
              </h1>
              {viewingSong.song.author && (
                <p className="text-muted-foreground mb-8">{viewingSong.song.author}</p>
              )}
              <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                <pre className="whitespace-pre-wrap font-sans text-foreground leading-relaxed">
                  {viewingSong.song.lyrics}
                </pre>
              </div>

              {/* Navigation between songs */}
              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={handlePrevSong}
                  disabled={!hasPrev}
                  className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-foreground hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span>Anterior</span>
                </button>
                <span className="text-sm text-muted-foreground">
                  {currentIndex + 1} / {setlistSongs.length}
                </span>
                <button
                  onClick={handleNextSong}
                  disabled={!hasNext}
                  className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg text-foreground hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </>
          )}
        </main>
      </div>
    )
  }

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
          <h1 className="font-semibold text-foreground">Listas de Culto</h1>
          <div className="flex items-center gap-2">
  <button
    onClick={refreshData}
    className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
    title="Actualizar"
  >
    <RefreshCw className="w-5 h-5" />
  </button>

  <button
    onClick={() => setShowCreateForm(true)}
    className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
  >
    <Plus className="w-5 h-5" />
  </button>
</div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Search bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar listas..."
            className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary text-foreground placeholder:text-muted-foreground"
          />
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreate}
            className="mb-6 bg-card p-4 rounded-xl border border-border"
          >
            <label
              htmlFor="setlist-name"
              className="block text-sm font-medium text-foreground mb-2"
            >
              Nombre de la lista
            </label>
            <div className="flex gap-2">
              <input
                id="setlist-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Culto Domingo"
                className="flex-1 px-3 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground placeholder:text-muted-foreground"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                Crear
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false)
                  setNewName("")
                }}
                className="px-4 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {filteredSetlists.length === 0 ? (
          <div className="text-center py-16">
            <ListMusic className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              {searchQuery ? "No se encontraron listas" : "No tienes listas de culto"}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowCreateForm(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                Crear primera lista
              </button>
            )}
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {filteredSetlists.map((setlist) => (
              <li
                key={setlist.id}
                className="bg-card rounded-xl border border-border overflow-hidden"
              >
                <div className="flex items-center justify-between p-4">
                  <button
                    onClick={() =>
                      setExpandedSetlist(
                        expandedSetlist === setlist.id ? null : setlist.id
                      )
                    }
                    className="flex items-center gap-3 flex-1 text-left"
                  >
                    <ListMusic className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">
                        {setlist.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {setlist.songIds.length} canciones
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setShowAddSongModal(setlist.id)
                        setAddSongSearch("")
                      }}
                      className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                      title="Agregar cancion a la lista"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/setlist/${setlist.id}`

                        navigator.clipboard.writeText(url)

                        alert("Link copiado 😎")
                      }}
                      className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors"
                      title="Compartir lista"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Eliminar esta lista?")) {
                          onDelete(setlist.id)
                        }
                      }}
                      className="p-2 text-destructive hover:bg-destructive/10 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight
                      className={`w-5 h-5 text-muted-foreground transition-transform ${expandedSetlist === setlist.id ? "rotate-90" : ""
                        }`}
                    />
                  </div>
                </div>

                {expandedSetlist === setlist.id && (
                  <div className="border-t border-border">
                    {setlist.songIds.length === 0 ? (
                      <p className="p-4 text-sm text-muted-foreground text-center">
                        No hay canciones en esta lista
                      </p>
                    ) : (
                      <ul>
                        {setlist.songIds.map((songId, index) => {
                          const song = getSongById(songId)
                          if (!song) return null
                          return (
                            <li
                              key={songId}
                              className="flex items-center border-b border-border last:border-b-0"
                            >
                              <div className="flex flex-col">
                                <button
                                  onClick={() => handleMoveUp(setlist.id, index)}
                                  disabled={index === 0}
                                  className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  title="Mover arriba"
                                >
                                  <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleMoveDown(setlist.id, index, setlist.songIds.length)}
                                  disabled={index === setlist.songIds.length - 1}
                                  className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                  title="Mover abajo"
                                >
                                  <ChevronDown className="w-4 h-4" />
                                </button>
                              </div>
                              <button
                                onClick={() => handleViewSong(song, setlist.id)}
                                className="flex-1 px-4 py-3 text-left hover:bg-muted transition-colors"
                              >
                                <span className="text-sm text-muted-foreground mr-3">
                                  {index + 1}.
                                </span>
                                <span className="text-foreground">
                                  {song.title}
                                </span>
                              </button>
                              <button
                                onClick={() =>
                                  onRemoveSongFromSetlist(setlist.id, songId)
                                }
                                className="p-2 mr-2 text-muted-foreground hover:text-destructive transition-colors"
                                title="Quitar de la lista"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                )}

                {/* Add Song Modal */}
                {showAddSongModal === setlist.id && (
                  <div className="fixed inset-0 bg-foreground/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-xl w-full max-w-md max-h-[80vh] flex flex-col">
                      <div className="flex items-center justify-between p-4 border-b border-border">
                        <h3 className="font-semibold text-foreground">
                          Agregar cancion a {setlist.name}
                        </h3>
                        <button
                          onClick={() => setShowAddSongModal(null)}
                          className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <input
                            type="text"
                            value={addSongSearch}
                            onChange={(e) => setAddSongSearch(e.target.value)}
                            placeholder="Buscar cancion..."
                            className="w-full pl-9 pr-4 py-2 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground placeholder:text-muted-foreground text-sm"
                            autoFocus
                          />
                        </div>
                      </div>
                      <div className="flex-1 overflow-y-auto px-4 pb-4">
                        {getAvailableSongsForSetlist(setlist).length === 0 ? (
                          <p className="text-center text-sm text-muted-foreground py-8">
                            No hay canciones disponibles
                          </p>
                        ) : (
                          <ul className="flex flex-col gap-2">
                            {getAvailableSongsForSetlist(setlist).map((song) => (
                              <li key={song.id}>
                                <button
                                  onClick={() => {
                                    onAddSongToSetlist(setlist.id, song.id)
                                    setShowAddSongModal(null)
                                  }}
                                  className="w-full p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors text-left"
                                >
                                  <p className="font-medium text-foreground text-sm">
                                    {song.title}
                                  </p>
                                  {song.author && (
                                    <p className="text-xs text-muted-foreground">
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
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
