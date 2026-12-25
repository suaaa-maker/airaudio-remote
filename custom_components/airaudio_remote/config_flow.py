"""Pair using a short-lived setup screen and a return code on Android."""
import asyncio
import secrets
from time import monotonic

try:
    import probatio as vol
except ImportError:
    import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, OptionsFlow
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError

from . import speakers
from .transport import DOMAIN, send, targets


class AirAudioFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return SpeakerOptions()

    async def async_step_user(self, user_input=None):
        taken = {e.unique_id for e in self._async_current_entries()}
        choices = {k: v[0] for k, v in targets(self.hass).items() if k not in taken}
        if user_input is None:
            if not choices:
                return self.async_abort(reason="no_devices")
            return self.async_show_form(
                step_id="user", data_schema=vol.Schema({vol.Required("target"): vol.In(choices)})
            )
        self.target = user_input["target"]
        if self.target not in choices:
            return self.async_abort(reason="missing")
        await self.async_set_unique_id(self.target)
        self._abort_if_unique_id_configured()
        self.name = choices[self.target]
        self.secret = str(100000000000 + secrets.randbelow(900000000000))
        self.deadline = monotonic() + 300
        self.attempts = 0
        return await self.async_step_pair()

    async def _challenge(self):
        self.proof = 1000 + secrets.randbelow(9000)
        await send(self.hass, self.target, self.secret, "verify", self.proof)

    async def async_step_pair(self, user_input=None):
        errors = {}
        if monotonic() >= self.deadline:
            return self.async_abort(reason="expired")
        if user_input is not None:
            try:
                await self._challenge()
            except (HomeAssistantError, asyncio.TimeoutError):
                errors["base"] = "cannot_connect"
            else:
                return await self.async_step_confirm()
        return self.async_show_form(
            step_id="pair", data_schema=vol.Schema({}), errors=errors,
            description_placeholders={"device": self.name, "code": self.secret},
        )

    async def async_step_confirm(self, user_input=None):
        errors = {}
        if monotonic() >= self.deadline:
            return self.async_abort(reason="expired")
        if user_input is not None:
            self.name = user_input.get("name", self.name).strip()
            try:
                if user_input.get("resend"):
                    await self._challenge()
                elif not self.name:
                    errors["name"] = "invalid_name"
                elif user_input.get("proof", "").strip() != str(self.proof):
                    self.attempts += 1
                    if self.attempts >= 5:
                        return self.async_abort(reason="expired")
                    errors["proof"] = "invalid_proof"
                else:
                    self._abort_if_unique_id_configured()
                    refs = speakers.references(self.hass, user_input.get("speakers", []))
                    await send(self.hass, self.target, self.secret, "activate")
                    return self.async_create_entry(
                        title=self.name, data={"secret": self.secret}, options={"speakers": refs}
                    )
            except ValueError:
                errors["speakers"] = "invalid_speaker"
            except (HomeAssistantError, asyncio.TimeoutError):
                errors["base"] = "cannot_connect"
        return self.async_show_form(
            step_id="confirm", errors=errors,
            data_schema=vol.Schema({
                vol.Optional("proof"): str,
                vol.Required("name", default=self.name): str,
                vol.Optional("speakers"): speakers.selector(self.hass),
                vol.Optional("resend", default=False): bool,
            }),
        )


class SpeakerOptions(OptionsFlow):
    async def async_step_init(self, user_input=None):
        errors = {}
        if user_input is not None:
            try:
                refs = speakers.references(self.hass, user_input.get("speakers", []))
            except ValueError:
                errors["speakers"] = "invalid_speaker"
            else:
                return self.async_create_entry(title="", data={"speakers": refs})
        current = speakers.resolve(self.hass, self.config_entry.options)
        return self.async_show_form(
            step_id="init", errors=errors,
            data_schema=vol.Schema({
                vol.Optional("speakers", description={"suggested_value": current}):
                    speakers.selector(self.hass),
            }),
        )
