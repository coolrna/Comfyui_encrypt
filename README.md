# ComfyUI-Workflow-Encrypt

Encrypt your ComfyUI workflow and share it with a key. Compatible with **ComfyUI Portable v0.3+**.

---

## Installation

1. Go to `ComfyUI/custom_nodes/`
2. Clone this repo:
```bash
git clone https://github.com/YOUR_USERNAME/ComfyUI-Workflow-Encrypt
```
3. Restart ComfyUI — `cryptography` installs automatically.

Or drop the folder manually into `ComfyUI/custom_nodes/` and restart.

---

## How to use

### Encrypt a workflow

1. Build your workflow as normal.
2. Click **Workflow → Encrypt → Save (Encrypted)** in the top menu.
3. A `.enc` file will be downloaded to your browser.
4. A dialog will display your **encryption key** — copy and store it safely. It will not be shown again.

### Decrypt a workflow

1. Click **Workflow → Encrypt → Load (Decrypt)** in the top menu.
2. Paste the encryption key when prompted.
3. Choose the `.enc` file from disk.
4. The workflow loads into ComfyUI if the key matches.

---

## Requirements

- ComfyUI Portable v0.3+
- Python package: `cryptography` (auto-installed)

---

## Credits

- [ComfyUI](https://github.com/comfyanonymous/ComfyUI) — the powerful and modular Stable Diffusion GUI.
