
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

export function deliverToSpock(zipBlob, side, isCurrent) {
    if (!["target", "candidate"].includes(side)) {
        throw new Error("Invalid recording side.");
    }

    if (!isCurrent()) return false;

    const input = document.getElementById("stem-zip-" + side);

    if (!input) {
        throw new Error("Sp0ck input unavailable.");
    }

    const file = new File(
        [zipBlob],
        "merlin-" + side + "-stems.zip",
        { type: "application/zip" }
    );

    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    const submitted = input.files[0];
    return new Promise((resolve, reject) => {
        const cleanup = () => {
            clearTimeout(timer);
            input.removeEventListener("merlin-import-complete", complete);
        };
        const complete = event => {
            if (event.detail?.file !== submitted || event.detail.side !== side) return;
            cleanup();
            if (!isCurrent()) resolve(false);
            else if (event.detail.success) resolve(true);
            else reject(new Error(event.detail.error));
        };
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error("Stem import timed out."));
        }, 60000);
        input.addEventListener("merlin-import-complete", complete);
        try {
            input.dispatchEvent(new Event("change", { bubbles: true }));
        } catch (error) {
            cleanup();
            reject(error);
        }
    });
}

export async function processRecording(recording, files, side, isCurrent) {
    if (location.origin !== "http://127.0.0.1:8890") {
        throw new Error("Local LIFTED required.");
    }
    return await runMerlin(recording, files, async audio => {
        if (!isCurrent()) return false;
        const token = await getMerlinToken();
        if (!isCurrent()) return false;
        const stems = await splitAudio(audio, token);
        if (!isCurrent()) return false;
        return deliverToSpock(stems, side, isCurrent);
    });
}
