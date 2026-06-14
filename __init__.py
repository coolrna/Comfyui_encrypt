import os
import json
import traceback

from cryptography.fernet import Fernet

import server
from aiohttp import web

# ─── Modern WEB_DIRECTORY export (no more manual shutil copy) ──────────────────
# ComfyUI v0.3+ automatically serves JS files from WEB_DIRECTORY.
# The old approach of copying files to ComfyUI/web/extensions/ is deprecated.
WEB_DIRECTORY = "./js"

NODE_CLASS_MAPPINGS = {}
NODE_DISPLAY_NAME_MAPPINGS = {}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS", "WEB_DIRECTORY"]


# ─── Routes ────────────────────────────────────────────────────────────────────

@server.PromptServer.instance.routes.post("/workflow_encrypt/save_encrypt")
async def save_encrypt(request):
    """
    Receives the current workflow JSON, encrypts it with a fresh Fernet key,
    and returns { key, encrypted_data } to the frontend.
    The key is printed once to the server console for the operator's records.
    """
    try:
        json_data = await request.json()
        workflow = json_data.get("workflow")
        if workflow is None:
            return web.json_response({"error": "Missing 'workflow' in request body"}, status=400)

        workflow_str = json.dumps(workflow)

        key = Fernet.generate_key()
        cipher = Fernet(key)
        key_str = key.decode("utf-8")

        print("\n" + "=" * 60)
        print("ComfyUI-Workflow-Encrypt  —  NEW ENCRYPTION KEY")
        print("Store this key carefully; it will NOT be shown again:")
        print(key_str)
        print("=" * 60 + "\n")

        encrypted = cipher.encrypt(workflow_str.encode("utf-8"))

        return web.json_response({
            "key": key_str,
            "encrypted_data": encrypted.decode("utf-8"),
        })

    except Exception:
        traceback.print_exc()
        return web.json_response({"error": "Encryption failed"}, status=500)


@server.PromptServer.instance.routes.post("/workflow_encrypt/load_decrypt")
async def load_decrypt(request):
    """
    Receives { decryptedKey, fileContent } and returns the decrypted workflow
    JSON, or an error payload if the key doesn't match.
    """
    try:
        json_data = await request.json()
        key_str = json_data.get("decryptedKey", "")
        file_content = json_data.get("fileContent", "")

        if not key_str or not file_content:
            return web.json_response({"error": "Missing key or fileContent"}, status=400)

        cipher = Fernet(key_str.encode("utf-8"))
        decrypted_bytes = cipher.decrypt(file_content.encode("utf-8"))
        workflow = json.loads(decrypted_bytes.decode("utf-8"))

        print("ComfyUI-Workflow-Encrypt: Decryption successful.")
        return web.json_response(workflow)

    except Exception as e:
        print(f"ComfyUI-Workflow-Encrypt: Decryption failed — {e}")
        return web.json_response({"error": "Decryption failed — wrong key or corrupted file"}, status=400)
