/**
 * ComfyUI-Workflow-Encrypt  (v2.0 — ComfyUI Portable v0.3+ / new frontend)
 *
 * Key changes vs the original:
 *  - Uses WEB_DIRECTORY (no manual shutil copy in __init__.py)
 *  - Buttons registered via app.registerExtension → menuCommands (topbar)
 *  - Dialogs use app.extensionManager.dialog instead of window.prompt / window.alert
 *  - Toast notifications via app.extensionManager.toast
 *  - File download uses a hidden <a> element (works in all modern browsers)
 *  - No legacy LiteGraph context-menu patching needed
 */

import { app } from "../../scripts/app.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** POST JSON to a backend route and return parsed response. */
async function apiPost(endpoint, body) {
    const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: resp.statusText }));
        throw new Error(err.error || `HTTP ${resp.status}`);
    }
    return resp.json();
}

/** Trigger a browser download of a text string. */
function downloadText(filename, text) {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/** Prompt the user for a text value via the new Dialog API. */
async function promptDialog(title, message) {
    return app.extensionManager.dialog.prompt({ title, message });
}

/** Show a success toast. */
function toastSuccess(msg) {
    app.extensionManager.toast.add({ severity: "success", summary: msg, life: 4000 });
}

/** Show an error toast. */
function toastError(msg) {
    app.extensionManager.toast.add({ severity: "error", summary: msg, life: 6000 });
}

/** Read a File object as text (returns a Promise<string>). */
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

/** Open a native file-picker and return the chosen File (or null). */
function pickFile(accept = "") {
    return new Promise((resolve) => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = accept;
        input.style.display = "none";
        document.body.appendChild(input);
        input.addEventListener("change", () => {
            resolve(input.files?.[0] ?? null);
            document.body.removeChild(input);
        });
        input.addEventListener("cancel", () => {
            resolve(null);
            document.body.removeChild(input);
        });
        input.click();
    });
}

// ─── Core actions ─────────────────────────────────────────────────────────────

async function saveEncrypted() {
    try {
        // Grab the current graph as a workflow object
        const workflow = app.graph.serialize();

        const result = await apiPost("/workflow_encrypt/save_encrypt", { workflow });

        if (result.error) throw new Error(result.error);

        const { key, encrypted_data } = result;

        // Download the encrypted file
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        downloadText(`workflow_encrypted_${timestamp}.enc`, encrypted_data);

        // Show the key in a dialog so the user can copy it
        await app.extensionManager.dialog.alert({
            title: "Encryption Key — Save This Now!",
            message:
                "Your workflow was encrypted and downloaded.\n\n" +
                "The key below will NOT be shown again. Copy and store it safely:\n\n" +
                key,
        });

        toastSuccess("Workflow encrypted and downloaded!");
    } catch (err) {
        console.error("[ComfyUI-Workflow-Encrypt] saveEncrypted error:", err);
        toastError(`Encryption failed: ${err.message}`);
    }
}

async function loadDecrypted() {
    try {
        // 1. Ask for the decryption key
        const key = await promptDialog(
            "Load Encrypted Workflow",
            "Paste your decryption key:"
        );
        if (!key) return; // user cancelled

        // 2. Open file picker for the .enc file
        const file = await pickFile(".enc,.txt");
        if (!file) return; // user cancelled

        const fileContent = await readFileAsText(file);

        // 3. Send to backend for decryption
        const workflow = await apiPost("/workflow_encrypt/load_decrypt", {
            decryptedKey: key.trim(),
            fileContent: fileContent.trim(),
        });

        if (workflow.error) throw new Error(workflow.error);

        // 4. Load workflow into the canvas
        await app.loadGraphData(workflow);
        toastSuccess("Encrypted workflow loaded successfully!");
    } catch (err) {
        console.error("[ComfyUI-Workflow-Encrypt] loadDecrypted error:", err);
        toastError(`Decryption failed: ${err.message}`);
    }
}

// ─── Register extension ───────────────────────────────────────────────────────

app.registerExtension({
    name: "comfyui.workflow.encrypt",

    // Topbar menu commands (new frontend API — v1.3.1+)
    commands: [
        {
            id: "workflow-encrypt.save",
            label: "Save (Encrypted)",
            function: saveEncrypted,
        },
        {
            id: "workflow-encrypt.load",
            label: "Load (Decrypt)",
            function: loadDecrypted,
        },
    ],

    menuCommands: [
        {
            path: ["Workflow", "Encrypt"],
            commands: ["workflow-encrypt.save", "workflow-encrypt.load"],
        },
    ],

    // setup() runs once after the app is ready — good place for version logging
    async setup() {
        console.log(
            "%c[ComfyUI-Workflow-Encrypt] v2.0 loaded — " +
            "Find buttons under Workflow → Encrypt in the top menu.",
            "color: #7ec8e3; font-weight: bold;"
        );
    },
});
