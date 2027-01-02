
import { resolveAudio } from "./audio-resolver.js";
import { createLocalProvider } from "./local-provider.js";

export async function runMerlin(recording, files, processAudio) {
    const provider = createLocalProvider(files);

    const audio = await resolveAudio(recording, [provider]);

    if (!audio) {
        throw new Error("Matching audio file not found.");
    }

    return await processAudio(audio);
}
