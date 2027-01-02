// Resolve an identified recording using caller-supplied, authorized audio providers.
// Each provider implements async find(recording), returning a File or null.
// No providers are installed here; this module performs no audio acquisition itself.
export async function resolveAudio(recording, audioProviders = []) {
    for (const provider of audioProviders) {
        const audio = await provider.find(recording);
        if (audio) return audio;
    }
    return null;
}
