"use client"

import { ArrowLeft, Save, Edit3, X } from "lucide-react"
import type { Song } from "@/lib/types"
import { useState, useEffect } from "react"

interface ChordsViewProps {
  song: Song
  onBack: () => void
  onUpdateChords: (id: string, chords: string) => void
}

// Parse lyrics with chords in format [Chord]word
function parseChordedLyrics(text: string) {
  const lines = text.split("\n")
  return lines.map((line, lineIndex) => {
    const parts: { type: "chord" | "text"; content: string }[] = []
    const regex = /\[([^\]]+)\]/g
    let lastIndex = 0
    let match

    while ((match = regex.exec(line)) !== null) {
      // Add text before chord
      if (match.index > lastIndex) {
        parts.push({ type: "text", content: line.slice(lastIndex, match.index) })
      }
      // Add chord
      parts.push({ type: "chord", content: match[1] })
      lastIndex = regex.lastIndex
    }

    // Add remaining text
    if (lastIndex < line.length) {
      parts.push({ type: "text", content: line.slice(lastIndex) })
    }

    // If line is empty, add empty text
    if (parts.length === 0) {
      parts.push({ type: "text", content: "" })
    }

    return { lineIndex, parts }
  })
}

export function ChordsView({ song, onBack, onUpdateChords }: ChordsViewProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(song.chords || song.lyrics)

  useEffect(() => {
    setEditText(song.chords || song.lyrics)
  }, [song])

  const handleSave = () => {
    onUpdateChords(song.id, editText)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditText(song.chords || song.lyrics)
    setIsEditing(false)
  }

  const parsedLyrics = parseChordedLyrics(song.chords || song.lyrics)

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
                  title="Guardar acordes"
                >
                  <Save className="w-5 h-5" />
                </button>
                <button
                  onClick={handleCancel}
                  className="p-2 text-muted-foreground hover:bg-muted rounded-full transition-colors"
                  title="Cancelar"
                >
                  <X className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-primary hover:bg-muted rounded-full transition-colors"
                title="Editar acordes"
              >
                <Edit3 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">{song.title}</h1>
        {song.author && (
          <p className="text-muted-foreground mb-4">{song.author}</p>
        )}

        {isEditing ? (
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
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={25}
              className="w-full px-4 py-3 bg-input border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary text-foreground font-mono text-sm resize-none"
              placeholder="[Am]Abre mis [G]ojos, oh [C]Cristo..."
            />
          </div>
        ) : (
          <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
            <div className="font-sans text-foreground leading-loose">
              {parsedLyrics.map((line, idx) => (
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
      </main>
    </div>
  )
}
