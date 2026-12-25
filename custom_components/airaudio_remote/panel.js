// Standalone Home Assistant panel. All actions go through HA entity permissions.
class AirAudioRemotePanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: "open"});
    this.chosen = null;
    this.pending = false;
  }

  set hass(hass) {
    this.ha = hass;
    const zh = (hass.language || "").startsWith("zh");
    if (this.zh !== zh) {
      this.zh = zh;
      this.render();
      this.list = null;
    }
    this.sync();
  }

  t(zh, en) { return this.zh ? zh : en; }
  find(q) { return this.shadowRoot.querySelector(q); }

  sync() {
    const items = Object.values(this.ha.states).filter(s =>
      s.entity_id.startsWith("media_player.") && s.attributes.airaudio_remote === true
    ).sort((a,b) => a.entity_id.localeCompare(b.entity_id));
    const opts = items.map(s => [s.entity_id, s.attributes.friendly_name || s.entity_id]);
    if (this.chosen === null && opts.length === 1) this.chosen = opts[0][0];
    const select = this.find("select");
    if (JSON.stringify(opts) !== this.list) {
      this.list = JSON.stringify(opts);
      select.replaceChildren(new Option(this.t("選擇裝置","Select device"), ""));
      for (const [id,name] of opts) {
        const duplicate = opts.some(([other,label]) => id !== other && name === label);
        select.add(new Option(duplicate ? name+" · "+id : name, id));
      }
    }
    const active = items.find(s => s.entity_id === this.chosen);
    select.value = active?.entity_id || "";
    select.disabled = this.pending || !items.length;
    this.ready = !!active && active.state !== "unavailable";
    this.find(".hint").textContent = !items.length ?
      this.t("沒有可用的遙控器，請確認 HA 配對與權限。","No remotes. Check pairing and access.") :
      !active ? this.t("請選擇要控制的 Android 裝置。","Select an Android device.") :
      !this.ready ? this.t("Companion 通知服務無法使用。","Companion notification service unavailable.") :
      this.t("未啟動串流也能控制目前的播放器。串流音量百分比是預設值，沒有即時回報。",
        "Playback controls work without an AirAudio stream. Stream volume percentages are presets, not live readings.");
    this.shadowRoot.querySelectorAll("[data-key]").forEach(b => b.disabled = this.pending || !this.ready);
    this.find("#remote-id").textContent = active?.entity_id || "";
    this.find("#remote-id").hidden = !active;
    this.receivers(active);
  }

  more(id) {
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      bubbles:true, composed:true, detail:{entityId:id}
    }));
  }

  receivers(active) {
    const t = this.t.bind(this);
    const area = this.find("#receivers");
    area.hidden = !active;
    const list = this.find("#speakers");
    const ids = (active?.attributes.airaudio_speakers || []).filter(id =>
      id.startsWith("media_player.") && this.ha.states[id] && !this.ha.states[id].attributes.airaudio_remote);
    const key = JSON.stringify([active?.entity_id, ...ids]);
    if (list.dataset.receivers !== key) {
      list.replaceChildren();
      list.dataset.receivers = key;
      for (const id of ids) list.append(this.createReceiver(id));
    }
    this.find("#receiver-note").textContent = ids.length ?
      t("調整會影響喇叭目前播放的音源，串流目的地仍在 AirAudio 選擇。",
        "Volume affects the current source. Choose streaming destinations in AirAudio.") :
      t("可到「裝置與服務 → AirAudio Remote → 設定」選擇喇叭。",
        "Choose speakers in Devices & services → AirAudio Remote → Configure.");
    for (const row of list.children) row.refresh();
  }

  createReceiver(id) {
    const row = document.createElement("div");
    row.className = "receiver";
    const t = this.t.bind(this);
    row.innerHTML = `
      <button class="details"><ha-icon icon="mdi:speaker"></ha-icon><span></span></button>
      <div class="controls">
        <button class="down" aria-label="${t("降低音量","Volume down")}">−</button>
        <input type="range" min="0" max="100" step="1">
        <button class="up" aria-label="${t("提高音量","Volume up")}">+</button>
        <strong></strong>
        <button class="mute">${t("靜音","Mute")}</button>
        <button class="restore">${t("解除靜音","Unmute")}</button>
      </div>
      <small role="status"></small>`;
    const get = q => row.querySelector(q);
    const range = get("input"), value = get("strong"), status = get("small");
    const owner = this.chosen;
    let waiting = false, editing = false, feedback = "";
    get(".details").onclick = () => this.more(id);
    row.refresh = () => {
      const state = this.ha.states[id];
      if (!state) return;
      const a = state.attributes, features = Number(a.supported_features || 0);
      const available = state.state !== "unavailable" && state.state !== "unknown";
      const level = Number.isFinite(a.volume_level) ? Math.round(a.volume_level*100) : null;
      const adjustable = !!(features & 4);
      const steps = !!(features & 1024), mute = !!(features & 8);
      const label = a.friendly_name || id;
      get(".details span").textContent = label;
      get(".details").title = id;
      range.setAttribute("aria-label",label+" "+t("音量","volume"));
      range.hidden = !adjustable || level === null;
      get(".down").hidden = get(".up").hidden = !steps;
      get(".mute").hidden = !mute || a.is_volume_muted === true;
      get(".restore").hidden = !mute || a.is_volume_muted === false;
      if (!available || range.hidden) editing = false;
      if (!editing) {
        if (level !== null) range.value = level;
        value.textContent = available && level !== null ? level+"%" : "";
      }
      for (const control of row.querySelectorAll(".controls > button,input"))
        control.disabled = waiting || !available;
      status.textContent = !available ? t("目前無法使用","Unavailable") :
        !(adjustable || steps || mute) ? t("此播放器未提供音量控制","Volume controls unavailable") :
        (adjustable && level === null && !steps && !feedback) ?
        t("播放器未回報音量，已隱藏滑桿","No volume reported. Slider hidden.") : feedback;
    };
    const send = async (action, args={}) => {
      const active = this.ha.states[owner];
      const current = this.ha.states[id];
      if (waiting || !row.isConnected || this.chosen !== owner ||
          !active?.attributes.airaudio_speakers?.includes(id) || !current ||
          current.attributes.airaudio_remote || ["unknown","unavailable"].includes(current.state)) return;
      waiting = true;
      feedback = t("傳送中…","Sending…");
      row.refresh();
      try {
        await this.ha.callService("media_player",action,{entity_id:id,...args});
        feedback = "";
      } catch {
        feedback = t("無法調整，請確認裝置及權限。","Check receiver and permissions.");
      } finally {
        waiting = false;
        row.refresh();
      }
    };
    range.oninput = () => { editing = true; value.textContent = range.value+"%"; };
    range.onchange = () => {
      editing = false;
      if (!range.disabled && !range.hidden) send("volume_set",{volume_level:Number(range.value)/100});
    };
    range.onpointercancel = range.onblur = () => { editing=false; row.refresh(); };
    get(".down").onclick = () => send("volume_down");
    get(".up").onclick = () => send("volume_up");
    get(".mute").onclick = () => send("volume_mute",{is_volume_muted:true});
    get(".restore").onclick = () => send("volume_mute",{is_volume_muted:false});
    return row;
  }

  async run(key, label) {
    if (!this.ready || this.pending) return;
    const id = this.chosen;
    const target = this.find("select").selectedOptions[0].text;
    if (key === "media_stop" && !window.confirm(this.t("停止串流？","Stop streaming?")+"  "+target)) return;
    let action = key;
    const data = {entity_id: id};
    if (/^[0-9]+$/.test(key)) {
      action = "volume_set";
      data.volume_level = Number(key) / 100;
    } else if (key === "mute" || key === "unmute") {
      action = "volume_mute";
      data.is_volume_muted = key === "mute";
    }
    this.pending = true;
    this.sync();
    this.find("output").textContent = this.t("傳送中…","Sending…");
    try {
      await this.ha.callService("media_player",action,data);
      this.find("output").textContent = this.t("已交給 HA","Sent to HA")+" · "+label;
    } catch {
      this.find("output").textContent = this.t("傳送失敗，請檢查權限與 Companion。","Send failed. Check permissions and Companion.");
    } finally {
      this.pending = false;
      this.sync();
    }
  }

  render() {
    const t = this.t.bind(this);
    const key = (action,icon,label) => `<button data-key="${action}">
      ${icon ? `<ha-icon icon="mdi:${icon}"></ha-icon>` : ""}<span>${label}</span></button>`;
    this.shadowRoot.innerHTML = `
      <style>
        :host{display:block;height:100%;overflow:auto;background:var(--primary-background-color,#f4f6fa);
          color:var(--primary-text-color,#162334);font:16px var(--primary-font-family,system-ui)}
        *{box-sizing:border-box}
        header,section,.picker{background:var(--card-background-color,white)}
        header{display:flex;align-items:center;gap:12px;padding:4px 12px;min-height:56px;
          border-bottom:1px solid var(--divider-color,#ddd);font-size:20px;font-weight:500}
        main{max-width:900px;padding:24px;margin:auto}
        .picker{border:1px solid var(--divider-color,#ddd);border-radius:14px;display:flex;align-items:center;
          padding:8px 16px;gap:12px;color:var(--primary-color,#1378ae)}
        select{background:inherit;color:var(--primary-text-color,#162334);font:inherit;font-size:18px;
          min-width:0;flex:1;border:0;height:44px;cursor:pointer}
        article{display:grid;grid-template-columns:1.1fr 1fr;gap:16px;align-items:start}
        section{padding:20px;border-radius:18px;border:1px solid var(--divider-color,#ddd)}
        h2{font-size:17px;font-weight:600;margin:0 0 15px}
        .row{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}
        .four{grid-template-columns:repeat(4,minmax(0,1fr))}
        .row+.row,h2:not(:first-child){margin-top:16px}
        button{color:inherit;font:inherit;font-size:15px;cursor:pointer;border:0;border-radius:13px;
          display:flex;align-items:center;justify-content:center;gap:7px;background:transparent;
          min-height:46px;min-width:44px;padding:5px}
        [data-key]{background:color-mix(in srgb,var(--primary-color,#1384af) 10%,transparent)}
        button ha-icon{color:var(--primary-color,#1275a0)}
        button:active{transform:scale(.96)}
        button:focus-visible,select:focus-visible{outline:2px solid var(--primary-color,#1384af)}
        button:disabled{opacity:.45;cursor:default}
        .big button{font-weight:600;min-height:90px;flex-direction:column;--mdc-icon-size:32px}
        .play button{min-height:68px;flex-direction:column;font-size:14px}
        .stop{width:100%;margin-top:16px;background:transparent;border:1px solid var(--divider-color,#ddd)}
        .stop ha-icon{color:var(--error-color,#bc4343)}
        .hint,output{font-size:14px;line-height:1.6;display:block;margin:12px 4px;color:var(--secondary-text-color,#566779)}
        output{color:var(--primary-text-color,#162334);min-height:24px}
        [hidden]{display:none!important}
        #remote-id{font:13px monospace;min-height:32px;color:var(--secondary-text-color,#566779);overflow-wrap:anywhere}
        #receivers{margin-top:16px}
        #speakers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,325px),1fr));gap:12px}
        .receiver{min-width:0;border-radius:14px;padding:6px 12px 10px;border:1px solid var(--divider-color,#ddd)}
        .details{text-align:start;font-weight:600;overflow-wrap:anywhere;max-width:100%}
        .controls{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
        .controls button{color:var(--primary-color,#1378ae);background:color-mix(in srgb,currentColor 9%,transparent);padding:6px 9px}
        .controls input{flex:1 1 88px;min-width:65px;accent-color:var(--primary-color,#1378ae);height:34px;margin:0}
        strong{font-size:14px;font-variant-numeric:tabular-nums}
        small{color:var(--secondary-text-color,#566779)}
        #receiver-note{margin:10px 0 0}
        @media(max-width:730px){article{grid-template-columns:1fr;gap:12px}main{padding:12px}section{padding:14px}}
        @media(max-width:380px){.row{gap:4px}button,.play button{font-size:13px}}
      </style>
      <header><button id="menu" aria-label="${t("選單","Menu")}"><ha-icon icon="mdi:menu"></ha-icon></button>AirAudio Remote</header>
      <main>
        <label class="picker"><ha-icon icon="mdi:tablet-cellphone"></ha-icon>
          <select aria-label="${t("控制裝置","Control device")}"></select></label>
        <button id="remote-id" title="${t("實體詳細資料","Entity details")}"></button>
        <div class="hint"></div>
        <article>
          <section>
            <h2>${t("AirAudio 串流總音量","AirAudio stream volume")}</h2>
            <div class="row big">${key("volume_down","volume-minus",t("小一格","Quieter"))}
              ${key("volume_up","volume-plus",t("大一格","Louder"))}</div>
            <div class="row four">${[10,20,30,40].map(n=>key(n,null,n+"%")).join("")}</div>
            <h2>${t("本機媒體音量","Android media volume")}</h2>
            <div class="row">${key("mute","volume-off",t("本機靜音","Mute"))}
              ${key("unmute","volume-high",t("解除靜音","Unmute"))}</div>
          </section>
          <section>
            <h2>${t("目前的播放器","Current player")}</h2>
            <div class="row four play">${key("media_previous_track","skip-previous",t("上一首","Prev"))}
              ${key("media_play","play",t("播放","Play"))}${key("media_pause","pause",t("暫停","Pause"))}
              ${key("media_next_track","skip-next",t("下一首","Next"))}</div>
            ${key("media_stop","cast-off",t("停止串流","Stop stream")).replace("<button",'<button class="stop"')}
            <output aria-live="polite"></output>
          </section>
        </article>
        <section id="receivers" hidden>
          <h2>${t("接收端音量","Receiver volume")}</h2>
          <div id="speakers"></div>
          <div id="receiver-note" class="hint"></div>
        </section>
      </main>`;
    this.find("#menu").onclick = () => this.dispatchEvent(new CustomEvent("hass-toggle-menu",{bubbles:true,composed:true}));
    this.find("#remote-id").onclick = () => this.more(this.chosen);
    this.find("select").onchange = e => {
      this.chosen = e.target.value;
      this.find("output").textContent = "";
      this.sync();
    };
    this.shadowRoot.querySelectorAll("[data-key]").forEach(b => {
      b.onclick = () => this.run(b.dataset.key,b.textContent.trim());
    });
  }
}
if (!customElements.get("airaudio-remote-panel")) customElements.define("airaudio-remote-panel",AirAudioRemotePanel);
