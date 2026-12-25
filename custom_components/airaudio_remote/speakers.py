"""Keep registered speaker selections stable across entity ID edits."""
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.selector import EntitySelector

from .transport import DOMAIN


def is_remote(hass, entity_id):
    registered = er.async_get(hass).async_get(entity_id)
    state = hass.states.get(entity_id)
    return bool((registered and registered.platform == DOMAIN) or
                (state and state.attributes.get("airaudio_remote")))


def selector(hass):
    return EntitySelector({
        "filter": {"domain": "media_player"},
        "multiple": True, "reorder": True,
        "exclude_entities": [
            entity_id for entity_id in hass.states.async_entity_ids("media_player")
            if is_remote(hass, entity_id)
        ],
    })


def references(hass, selected):
    registry = er.async_get(hass)
    result = []
    for entity_id in dict.fromkeys(selected):
        if not entity_id.startswith("media_player.") or is_remote(hass, entity_id):
            raise ValueError("Expected a receiver")
        item = registry.async_get(entity_id)
        if not item and not hass.states.get(entity_id):
            raise ValueError("Missing receiver")
        result.append(item.id if item else entity_id)
    return result


def resolve(hass, options):
    registry = er.async_get(hass)
    result = []
    for ref in options.get("speakers", ()):
        item = registry.async_get(ref)
        entity_id = item.entity_id if item else ref
        if (entity_id.startswith("media_player.") and entity_id not in result
                and not is_remote(hass, entity_id)):
            result.append(entity_id)
    return result
