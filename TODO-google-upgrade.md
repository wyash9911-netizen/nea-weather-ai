# Google Weather + Maps Style Upgrade Tracker

## Plan: Real Google-Like Experience (Auto GPS, No API Key Input, Hourly, Clean UI)

✅ **Phase 0: New TODO - Done**

### Phase 1: Remove API Key Input Completely - ✅ DONE
- ✅ index.html: Removed #apiKeyInput + #saveKey (simple search bar)
- ✅ app.js: Simplified getApiKey() → demo only + free Nominatim geocoding

### Phase 2: Google-Like Features (app.js)
- [ ] Auto-load: On DOMContentLoaded → getCurrentLocation() (your real location instantly)
- [ ] Smart Search: City → free Nominatim geocode → lat/lon → weather (no key)
- [ ] Hourly Tab: OpenWeather hourly data
- [ ] UI Hooks: Tabs (Now/Hourly/5-Day), map resize

### Phase 3: UI Polish (index.html)
- [ ] Google-style layout: Big temp, cards, tabs, bigger map
- [ ] Clean design (minimal cyberpunk, toggle optional)

### Phase 4: Test & Complete
- [ ] Test: Load → auto your weather/map, search 'Delhi' → instant
- [ ] Update README.md
- [ ] Mark complete

**Note**: Without private API key, use free public data + demo for weather visuals. Fully real geolocation/map.

**Status**: Start Phase 1 now.

