"use client"

import { useEffect, useState } from "react"
import {
  Search,
  Plus,
  ListMusic,
  Music,
  RefreshCw,
  ArrowUpDown,
  ArrowDownAZ,
  ArrowUpAZ,
  Clock3,
} from "lucide-react"
import { useSongs } from "@/hooks/use-songs"
import { SearchModal } from "@/components/search-modal"
import { AddSongModal } from "@/components/add-song-modal"
import { SongView } from "@/components/song-view"
import { SetlistsView } from "@/components/setlists-view"
import { ChordsView } from "@/components/chords-view"
import type { Song } from "@/lib/types"


type View = "home" | "song" | "setlists" | "chords"

export default function Home() {
  const {
    songs,
    setlists,
    isLoading,
    addSong,
    deleteSong,
    updateSong,
    createSetlist,
    deleteSetlist,
    addSongToSetlist,
    removeSongFromSetlist,
    reorderSongsInSetlist,
    refreshData,
  } = useSongs()

  const [view, setView] = useState<View>("home")
  const [previousView, setPreviousView] = useState<View>("home")
  const [selectedSong, setSelectedSong] = useState<Song | null>(null)
  const [showSearch, setShowSearch] = useState(false)
  const [showAddSong, setShowAddSong] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [sortBy, setSortBy] = useState<"recent" | "oldest" | "az" | "za">("recent")
  const [showSortMenu, setShowSortMenu] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 50)
    }

    window.addEventListener("scroll", handleScroll)

    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  const handleSelectSong = (song: Song) => {
    setPreviousView(view)
    setSelectedSong(song)
    setView("song")
  }



  const handleUpdateChords = (id: string, chords: string) => {
    updateSong(id, { chords })
    // Update selectedSong with new chords
    if (selectedSong && selectedSong.id === id) {
      setSelectedSong({ ...selectedSong, chords })
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Music className="w-12 h-12 text-primary animate-pulse" />
          <p className="text-muted-foreground">Cargando himnario...</p>
        </div>
      </div>
    )
  }

  if (view === "chords" && selectedSong) {
    return (
      <ChordsView
        song={selectedSong}
        onBack={() => setView("song")}
        onUpdateChords={handleUpdateChords}
      />
    )
  }

  if (view === "song" && selectedSong) {
    return (
      <SongView
        song={selectedSong}
        onBack={() => {
          setView(previousView)
          setSelectedSong(null)
        }}


        onDelete={deleteSong}
        onUpdate={updateSong}
        setlists={setlists}
        onAddToSetlist={addSongToSetlist}
        onViewChords={() => setView("chords")}
      />
    )
  }

  if (view === "setlists") {
    return (
      <SetlistsView
        setlists={setlists}
        songs={songs}
        onBack={() => setView("home")}
        onCreate={createSetlist}
        onDelete={deleteSetlist}
        onSelectSong={handleSelectSong}
        onRemoveSongFromSetlist={removeSongFromSetlist}
        onAddSongToSetlist={addSongToSetlist}
        onReorderSongs={reorderSongsInSetlist}
        onUpdateSong={updateSong}
        onDeleteSong={deleteSong}
        refreshData={refreshData}
      />
    )
  }

  const sortedSongs = [...songs].sort((a, b) => {
  switch (sortBy) {
    case "az":
      return a.title.localeCompare(b.title)

    case "za":
      return b.title.localeCompare(a.title)

    case "oldest":
      return a.createdAt - b.createdAt

    case "recent":
    default:
      return b.createdAt - a.createdAt
  }
})

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-3">
            <Music className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">
              Dios es Fiel
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <button
            onClick={() => setShowSearch(true)}
            className="flex flex-col items-center gap-2 p-6 bg-card rounded-xl border border-border hover:border-primary hover:shadow-md transition-all w-full"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Search className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Buscar</span>
          </button>

          <button
            onClick={() => setShowAddSong(true)}
            className="flex flex-col items-center gap-2 p-6 bg-card rounded-xl border border-border hover:border-primary hover:shadow-md transition-all w-full"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Plus className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Agregar</span>
          </button>

          <button
            onClick={() => setView("setlists")}
            className="flex flex-col items-center gap-2 p-6 bg-card rounded-xl border border-border hover:border-primary hover:shadow-md transition-all w-full"
          >
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <ListMusic className="w-6 h-6 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Listas</span>
          </button>

          <button
  onClick={refreshData}
  className="flex flex-col items-center justify-center gap-3 p-6 bg-card border border-border rounded-xl hover:border-primary hover:shadow-md transition-all w-full"
>
  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
    <RefreshCw className="w-6 h-6 text-primary" />
  </div>

  <span className="text-sm font-medium">
    Actualizar
  </span>
</button>
        </div>

        <section>
  <div className="flex items-center justify-between mb-4 relative">
    <h2 className="text-lg font-semibold text-foreground">
      Todas las canciones
    </h2>

    <button
  onClick={() => setShowSortMenu(!showSortMenu)}
  className="p-2 rounded-lg hover:bg-muted transition-colors"
  title="Ordenar"
>
  <ArrowUpDown className="w-5 h-5 text-primary" />
</button>

    {showSortMenu && (
      <div className="absolute right-0 top-10 w-48 bg-card border border-border rounded-xl shadow-lg z-20 overflow-hidden">
        <button
  onClick={() => {
    setSortBy("recent")
    setShowSortMenu(false)
  }}
  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted"
>
  <Clock3 className="w-4 h-4 text-primary" />
  Más recientes
</button>

        <button
  onClick={() => {
    setSortBy("oldest")
    setShowSortMenu(false)
  }}
  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted"
>
  <Clock3 className="w-4 h-4 text-primary" />
  Más antiguas
</button>

        <button
  onClick={() => {
    setSortBy("az")
    setShowSortMenu(false)
  }}
  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted"
>
  <ArrowDownAZ className="w-4 h-4 text-primary" />
  A → Z
</button>

        <button
  onClick={() => {
    setSortBy("za")
    setShowSortMenu(false)
  }}
  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-muted"
>
  <ArrowUpAZ className="w-4 h-4 text-primary" />
  Z → A
</button>
      </div>
    )}
  </div>
          {songs.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                No hay canciones guardadas
              </p>
              <button
                onClick={() => setShowAddSong(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                Agregar primera cancion
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {sortedSongs.map((song) => (
                <li key={song.id}>
                  <div className="w-full p-4 bg-card rounded-xl border border-border hover:border-primary hover:shadow-sm transition-all">
                    <button
                      onClick={() => handleSelectSong(song)}
                      className="w-full text-left"
                    >
                      <p className="font-medium text-foreground">{song.title}</p>

                      {song.author && (
                        <p className="text-sm text-muted-foreground">
                          {song.author}
                        </p>
                      )}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <SearchModal
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
        songs={songs}
        onSelectSong={handleSelectSong}
      />

      <AddSongModal
        isOpen={showAddSong}
        onClose={() => setShowAddSong(false)}
        onAdd={addSong}
      />

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-primary text-white p-3 rounded-full shadow-lg hover:scale-110 transition-all"
        >
          ↑
        </button>
      )}

    </div>
  )
}
