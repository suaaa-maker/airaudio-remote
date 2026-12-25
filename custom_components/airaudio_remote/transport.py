"""One Android Companion registration per remote. Never route by display title."""
import hashlib
import hmac
import secrets
import time
from collections import Counter

from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import slugify

DOMAIN = "airaudio_remote"
PACKAGE = "local.tcl.audiobridge"


def targets(hass):
    rows = []
    for entry in hass.config_entries.async_entries("mobile_app"):
        data = entry.data
        name = data.get("device_name", "")
        service = slugify(f"mobile_app_{name}")
        rows.append((entry, name, service))
    counts = Counter(service for _, _, service in rows)
    return {
        entry.entry_id: (name, service)
        for entry, name, service in rows
        if name and counts[service] == 1
        and entry.disabled_by is None
        and entry.data.get("app_id", "").startswith("io.homeassistant.companion.android")
        and hass.services.has_service("notify", service)
    }


def extras(secret, op, value=0):
    nonce = "n" + secrets.token_hex(12)
    ts = int(time.time())
    body = f"1|{op}|{ts}|{nonce}|{value}".encode("ascii")
    mac = hmac.new(secret.encode("ascii"), body, hashlib.sha256).hexdigest()
    return f"op:{op},ts:{ts},nonce:{nonce},value:{value},mac:h{mac}"


async def send(hass, target, secret, op, value=0):
    route = targets(hass).get(target)
    if route is None:
        raise HomeAssistantError("Check Android Companion registration and unique device name")
    await hass.services.async_call(
        "notify", route[1],
        {"message": "command_broadcast_intent", "data": {
            "intent_package_name": PACKAGE,
            "intent_class_name": PACKAGE + ".Volume",
            "intent_action": PACKAGE + ".VOLUME",
            "intent_extras": extras(secret, op, value),
            "ttl": 0, "priority": "high",
        }}, blocking=True,
    )
