// Resolve files from an explicitly authorized local folder selection.
export function createLocalProvider(files) {
    const normalize = text =>
        text.normalize("NFC").trim().toLowerCase();
    const catalogue = Array.from(files);

    return {
        async find(recording) {
            if (typeof recording?.artist !== "string" ||
                typeof recording?.title !== "string") return null;
            const artist = normalize(recording.artist);
            const title = normalize(recording.title);
            if (!artist || !title || artist.includes(" - ") ||
                title.includes(" - ")) return null;
            const key = artist + " - " + title;

            const matches = catalogue.filter(file =>
                /\.(mp3|wav|flac|m4a|aiff|ogg)$/i.test(file.name) &&
                normalize(file.name.replace(/\.[^.]+$/, "")) === key
            );

            return matches.length === 1 ? matches[0] : null;
        }
    };
}
