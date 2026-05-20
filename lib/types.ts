export interface Song {
  id: string
  title: string
  author?: string
  lyrics: string
  chords?: string // Lyrics with chord annotations like [Am]palabra [G]otra
  createdAt: number
}

export interface Setlist {
  id: string
  name: string
  songIds: string[]
  createdAt: number
}
