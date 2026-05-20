import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

interface PageProps {
    params: Promise<{
        id: string
    }>
}

export default async function SharedSetlistPage({
    params,
}: PageProps) {
    const { id } = await params

    const setlistId = Number(id)

    const { data: setlist } = await supabase
        .from("setlists")
        .select("*")
        .eq("id", setlistId)
        .single()

    const { data: relations } = await supabase
        .from("setlist_songs")
        .select("*")
        .eq("setlist_id", setlistId)
        .order("position", { ascending: true })

    const songIds =
        relations?.map((rel) => rel.song_id) || []

    const { data: songs } = await supabase
        .from("canciones")
        .select("*")
        .in("id", songIds)

    return (
        <main className="min-h-screen p-6">
            <h1 className="text-3xl font-bold mb-6">
                {setlist?.name || "Lista"}
            </h1>

            <div className="flex flex-col gap-4">
                {songs?.map((song) => (
                    <div
                        key={song.id}
                        className="border rounded-xl p-4"
                    >
                        <h2 className="text-xl font-semibold">
                            {song.titulo}
                        </h2>

                        {song.autor && (
                            <p className="text-muted-foreground mb-4">
                                {song.autor}
                            </p>
                        )}

                        <pre className="whitespace-pre-wrap font-sans">
                            {song.letra}
                        </pre>
                    </div>
                ))}
            </div>
        </main>
    )
}