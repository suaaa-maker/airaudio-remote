"""Share a single sidebar panel across active config entries."""
import asyncio
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from homeassistant.helpers import config_validation as cv

from .transport import DOMAIN

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PATH = "airaudio-remote"
URL = "/airaudio_remote_static/panel.js"
PLATFORMS = [Platform.MEDIA_PLAYER]


async def async_setup(hass, config):
    await hass.http.async_register_static_paths([
        StaticPathConfig(URL, str(Path(__file__).with_name("panel.js")), False)
    ])
    hass.data[DOMAIN] = (asyncio.Lock(), set())
    return True


async def async_setup_entry(hass, entry):
    lock, loaded = hass.data[DOMAIN]
    async with lock:
        if not loaded:
            await panel_custom.async_register_panel(
                hass, frontend_url_path=PATH, webcomponent_name="airaudio-remote-panel",
                sidebar_icon="mdi:cast-audio", sidebar_title="AirAudio Remote",
                module_url=URL + "?v=0.5.0", require_admin=False,
            )
        try:
            await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
        except BaseException:
            if not loaded:
                frontend.async_remove_panel(hass, PATH)
            raise
        loaded.add(entry.entry_id)
    return True


async def async_unload_entry(hass, entry):
    lock, loaded = hass.data[DOMAIN]
    async with lock:
        if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
            return False
        loaded.discard(entry.entry_id)
        if not loaded:
            frontend.async_remove_panel(hass, PATH)
    return True
