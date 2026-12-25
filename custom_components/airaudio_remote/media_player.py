"""Send commands without claiming a playback or volume readback."""
from homeassistant.components.media_player import MediaPlayerEntity, MediaPlayerEntityFeature as F
from homeassistant.helpers.device_registry import DeviceInfo

from .speakers import resolve
from .transport import DOMAIN, send, targets


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([Remote(entry)])


class Remote(MediaPlayerEntity):
    _attr_has_entity_name = True
    _attr_name = None
    _attr_icon = "mdi:cast-audio"
    _attr_supported_features = (
        F.VOLUME_STEP | F.VOLUME_SET | F.VOLUME_MUTE | F.PREVIOUS_TRACK |
        F.PLAY | F.PAUSE | F.NEXT_TRACK | F.STOP
    )
    @property
    def extra_state_attributes(self):
        return {"airaudio_remote": True, "airaudio_speakers": resolve(self.hass, self._entry.options)}

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(self._entry.add_update_listener(self._options_changed))

    async def _options_changed(self, hass, entry):
        self.async_write_ha_state()

    def __init__(self, entry):
        self._entry = entry
        self._attr_unique_id = entry.unique_id
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.unique_id)},
            name=entry.title, model="AirAudio Remote", manufacturer="Android",
        )

    async def async_update(self):
        self._attr_available = self._entry.unique_id in targets(self.hass)

    async def _send(self, action, value=0):
        await send(self.hass, self._entry.unique_id, self._entry.data["secret"], action, value)

    async def async_volume_up(self):
        await self._send("up")

    async def async_volume_down(self):
        await self._send("down")

    async def async_set_volume_level(self, volume):
        await self._send("set", round(volume * 100))

    async def async_mute_volume(self, mute):
        await self._send("mute" if mute else "unmute")

    async def async_media_play(self):
        await self._send("play")

    async def async_media_pause(self):
        await self._send("pause")

    async def async_media_previous_track(self):
        await self._send("previous")

    async def async_media_next_track(self):
        await self._send("next")

    async def async_media_stop(self):
        await self._send("stream_stop")
