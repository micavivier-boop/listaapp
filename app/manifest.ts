import { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "ListaApp",
        short_name: "ListaApp",
        description: "Aplicación de listas de canciones",
        start_url: "/",
        display: "standalone",
        background_color: "#dceef5",
        theme_color: "#dceef5",
        icons: [
            {
                src: "/icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    }
}