"use client"

import { useState, useEffect, useCallback } from "react"
import type { Song, Setlist } from "@/lib/types"
import { supabase } from "@/lib/supabase"

const SONGS_KEY = "himnario-songs"
const SETLISTS_KEY = "himnario-setlists"

const defaultSongs: Song[] = [
  {
    id: "1",
    title: "Abre mis ojos",
    author: "Danilo Montero",
    lyrics: `Abre mis ojos, oh Cristo
Abre mis ojos, te pido
Yo quiero verte
Yo quiero verte

Ver tu gloria y tu poder
Contemplar tu majestad
Sentado en tu trono
Sobre querubines de luz
Reinando en poder

Abre mis ojos, oh Cristo
Abre mis ojos, te pido
Yo quiero verte
Yo quiero verte`,
    createdAt: Date.now(),
  },
  {
    id: "2",
    title: "Digno y Santo",
    author: "Marcos Brunet",
    lyrics: `Digno y Santo, Digno y Santo
Digno y Santo es el Señor
Dios Todopoderoso
El que era y que es
Y que ha de venir

Digno y Santo, Digno y Santo
Digno y Santo es el Señor
Dios Todopoderoso
El que era y que es
Y que ha de venir

Vestido de gloria y majestad
Rodeado de ángeles de luz
Eres Digno, Eres Santo
Eres Digno, Eres Santo`,
    createdAt: Date.now() - 1000,
  },
  {
    id: "3",
    title: "Tu Fidelidad",
    author: "Marcos Witt",
    lyrics: `Tu fidelidad es grande
Tu fidelidad incomparable es
Nadie como tú, bendito Dios
Grande es tu fidelidad

De mañana me levanto
Y tu amor ahí está
Al final del día
También ahí estás
Tu amor sigue igual

Tu fidelidad es grande
Tu fidelidad incomparable es
Nadie como tú, bendito Dios
Grande es tu fidelidad`,
    createdAt: Date.now() - 2000,
  },
]

export function useSongs() {
  const [songs, setSongs] = useState<Song[]>([])
  const [setlists, setSetlists] = useState<Setlist[]>([])
  const [isLoading, setIsLoading] = useState(true)


  const fetchSetlists = async () => {
    const { data: setlistsData, error: setlistsError } = await supabase
      .from("setlists")
      .select("*")
      .order("created_at", { ascending: false })

    const { data: relationsData, error: relationsError } = await supabase
      .from("setlist_songs")
      .select("*")
      .order("position", { ascending: true })

    if (setlistsError) {
      console.error("Error cargando listas:", setlistsError)
      return
    }

    if (relationsError) {
      console.error("Error cargando relaciones:", relationsError)
      return
    }

    if (setlistsData) {
      const formattedSetlists: Setlist[] = setlistsData.map((setlist) => {
        const relatedSongs = [...(relationsData || [])]
          .filter((rel) => rel.setlist_id === setlist.id)
          .sort((a, b) => {
            return (a.position ?? 0) - (b.position ?? 0)
          })
          .map((rel) => rel.song_id.toString())

        return {
          id: setlist.id.toString(),
          name: setlist.name,
          songIds: relatedSongs,
          createdAt: new Date(setlist.created_at).getTime(),
        }
      })

      setSetlists(formattedSetlists)
    }
  }

  const fetchSongs = async () => {
      const { data, error } = await supabase
        .from("canciones")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error cargando canciones:", error)
      } else if (data) {
        const formattedSongs: Song[] = data.map((song) => ({
          id: song.id.toString(),
          title: song.titulo,
          author: song.autor || "",
          lyrics: song.letra,
          createdAt: new Date(song.created_at).getTime(),
        }))

        setSongs(formattedSongs)
      }

      setIsLoading(false)
    }

    const refreshData = async () => {
  setIsLoading(true)

  await Promise.all([
    fetchSongs(),
    fetchSetlists()
  ])

  setIsLoading(false)
}


  useEffect(() => {
    
    fetchSongs()


    fetchSetlists()
  }, [])

  const addSong = useCallback(
    async (song: Omit<Song, "id" | "createdAt">) => {
      const { data, error } = await supabase
        .from("canciones")
        .insert([
          {
            titulo: song.title,
            autor: song.author,
            letra: song.lyrics,
          },
        ])
        .select()
        .single()

      if (error) {
        console.error("Error agregando canción:", error)
        return null
      }

      const newSong: Song = {
        id: data.id,
        title: data.titulo,
        author: data.autor || "",
        lyrics: data.letra,
        createdAt: new Date(data.created_at).getTime(),
      }

      setSongs((prev) => [newSong, ...prev])

      return newSong
    },
    []
  )

  const deleteSong = useCallback(async (id: string) => {
    const { error: relationError } = await supabase
      .from("setlist_songs")
      .delete()
      .eq("song_id", Number(id))

    if (relationError) {
      console.error("Error eliminando relaciones:", relationError)
      return
    }

    const { error } = await supabase
      .from("canciones")
      .delete()
      .eq("id", Number(id))

    if (error) {
      console.error("Error eliminando canción:", error)
      return
    }

    setSongs((prev) => prev.filter((s) => s.id !== id))

    setSetlists((prev) =>
      prev.map((setlist) => ({
        ...setlist,
        songIds: setlist.songIds.filter((songId) => songId !== id),
      }))
    )
  }, [])

  const updateSong = useCallback(
    async (
      id: string,
      updates: Partial<Omit<Song, "id" | "createdAt">>
    ) => {
      const { error } = await supabase
        .from("canciones")
        .update({
          titulo: updates.title,
          autor: updates.author,
          letra: updates.lyrics,
        })
        .eq("id", id)

      if (error) {
        console.error("Error actualizando canción:", error)
        return
      }

      setSongs((prev) => {
        return prev.map((song) => {
          if (song.id === id) {
            return { ...song, ...updates }
          }
          return song
        })
      })
    },
    []
  )

  const reorderSongsInSetlist = useCallback(
    async (setlistId: string, fromIndex: number, toIndex: number) => {
      const targetSetlist = setlists.find(
        (s) => s.id === setlistId
      )

      if (!targetSetlist) return

      const newSongIds = [...targetSetlist.songIds]

      const [movedId] = newSongIds.splice(fromIndex, 1)

      newSongIds.splice(toIndex, 0, movedId)

      const { error: deleteError } = await supabase
        .from("setlist_songs")
        .delete()
        .eq("setlist_id", Number(setlistId))

      if (deleteError) {
        console.error("Error borrando relaciones:", deleteError)
        return
      }

      const reorderedRelations = newSongIds.map((songId, index) => ({
        setlist_id: Number(setlistId),
        song_id: Number(songId),
        position: index,
      }))

      const { error: insertError } = await supabase
        .from("setlist_songs")
        .insert(reorderedRelations)

      if (insertError) {
        console.error("Error recreando orden:", insertError)
        return
      }

      setSetlists((prev) => {
        return prev.map((setlist) => {
          if (setlist.id === setlistId) {
            return {
              ...setlist,
              songIds: newSongIds,
            }
          }

          return setlist
        })
      })
    },
    [setlists]
  )

  const searchSongs = useCallback(
    (query: string) => {
      const lowerQuery = query.toLowerCase()
      return songs.filter(
        (song) =>
          song.title.toLowerCase().includes(lowerQuery) ||
          song.author?.toLowerCase().includes(lowerQuery) ||
          song.lyrics.toLowerCase().includes(lowerQuery)
      )
    },
    [songs]
  )

  const createSetlist = useCallback(async (name: string) => {
    const { data, error } = await supabase
      .from("setlists")
      .insert([
        {
          name,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Error creando setlist:", error)
      return null
    }

    const newSetlist: Setlist = {
      id: data.id.toString(),
      name: data.name,
      songIds: [],
      createdAt: new Date(data.created_at).getTime(),
    }

    setSetlists((prev) => [newSetlist, ...prev])

    return newSetlist
  }, [])


  const deleteSetlist = useCallback(async (id: string) => {
    const { error: relationsError } = await supabase
      .from("setlist_songs")
      .delete()
      .eq("setlist_id", Number(id))

    if (relationsError) {
      console.error("Error borrando relaciones:", relationsError)
      return
    }

    const { error } = await supabase
      .from("setlists")
      .delete()
      .eq("id", Number(id))

    if (error) {
      console.error("Error borrando lista:", error)
      return
    }

    setSetlists((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const addSongToSetlist = useCallback(
    async (setlistId: string, songId: string) => {
      const { error } = await supabase
        .from("setlist_songs")
        .insert([
          {
            setlist_id: Number(setlistId),
            song_id: Number(songId),
            position:
              setlists.find((s) => s.id === setlistId)?.songIds.length || 0,
          },
        ])

      if (error) {
        console.error("Error agregando canción a lista:", error)
        return
      }

      setSetlists((prev) => {
        return prev.map((setlist) => {
          if (
            setlist.id === setlistId &&
            !setlist.songIds.includes(songId)
          ) {
            return {
              ...setlist,
              songIds: [...setlist.songIds, songId],
            }
          }

          return setlist
        })
      })
    },
    [setlists]
  )

  const removeSongFromSetlist = useCallback(
    async (setlistId: string, songId: string) => {
      const { error } = await supabase
        .from("setlist_songs")
        .delete()
        .eq("setlist_id", Number(setlistId))
        .eq("song_id", Number(songId))

      if (error) {
        console.error("Error quitando canción de lista:", error)
        return
      }

      setSetlists((prev) => {
        return prev.map((setlist) => {
          if (setlist.id === setlistId) {
            return {
              ...setlist,
              songIds: setlist.songIds.filter((id) => id !== songId),
            }
          }

          return setlist
        })
      })
    },
    []
  )

  const getSongById = useCallback(
    (id: string) => {
      return songs.find((s) => s.id.toString() === id.toString())
    },
    [songs]
  )

  return {
    songs,
    setlists,
    isLoading,
    addSong,
    deleteSong,
    updateSong,
    searchSongs,
    createSetlist,
    deleteSetlist,
    addSongToSetlist,
    removeSongFromSetlist,
    reorderSongsInSetlist,
    getSongById,
    refreshData,
  }
}
