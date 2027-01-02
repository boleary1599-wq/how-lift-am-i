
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

export async function splitAudio(audio, token) {
    const response = await fetch("/split", {
        method: "POST",
        headers: {
            "X-Lifted-Token": token,
            "Content-Type": "application/octet-stream"
        },
        body: audio
    });

    if (!response.ok) {
        throw new Error("Stem separation failed.");
    }

    return await response.blob();
}

export async function getMerlinToken() {
    const response = await fetch("/api/merlin/session", {
        headers: {
            "X-Lifted-Session": "1"
        },
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("Merl1n authentication failed.");
    }

    const session = await response.json();
    return session.token;
}
