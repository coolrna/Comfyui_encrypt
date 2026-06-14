# ComfyUI-Workflow-Encrypt v2.0

Encrypt your ComfyUI workflow and share it with a key.  
**Compatible with ComfyUI Portable v0.3+ (new Vue/TS frontend).**

---

## What changed in v2.0

| Area | Original (v1) | v2.0 (this version) |
|---|---|---|
| JS loading | Manual `shutil.copy` to `web/extensions/` | `WEB_DIRECTORY = "./js"` — ComfyUI handles it |
| UI buttons | Old LiteGraph context menu / toolbar patches | Topbar **Workflow → Encrypt** menu (official API) |
| Dialogs | `window.prompt` / `window.alert` (broken in Desktop) | `app.extensionManager.dialog` |
| Notifications | `alert()` popups | Toast notifications |
| API routes | `/workflow_encrypt/save_encrypt_method` | `/workflow_encrypt/save_encrypt` (cleaner names) |

---

## Installation

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/your-fork/ComfyUI-Workflow-Encrypt
# restart ComfyUI — cryptography installs automatically via requirements.txt
```

Or drop the folder manually into `ComfyUI/custom_nodes/`.

---

## How to use

### Encrypt a workflow

1. Build your workflow as normal.
2. Click **Workflow → Encrypt → Save (Encrypted)** in the top menu.
3. A `.enc` file will be downloaded to your browser.
4. A dialog will display your **encryption key** — **copy and store it; it will not be shown again**.  
   (It is also printed once to the ComfyUI server console.)

### Decrypt a workflow

1. Click **Workflow → Encrypt → Load (Decrypt)** in the top menu.
2. Paste the encryption key when prompted.
3. Choose the `.enc` file from disk.
4. The workflow loads into ComfyUI if the key matches.

---

## Requirements

- ComfyUI Portable **v0.3+** (new frontend, `v24.x` builds)
- Python package: `cryptography` (auto-installed)
