# AirAudio Remote

Control AirAudio stream volume, Android playback and local mute from Home Assistant. Each paired Android device has its own remote and optional receiver controls. Music Assistant is optional. This community project is independent of AirAudio.

**[Download the Android bridge APK 0.5.3](https://github.com/suaaa-maker/airaudio-remote/releases/download/0.5.3/AirAudio-Remote-v0.5.3.apk)** · Android 10 or later. Install it on the device you want to control. The Home Assistant integration is installed separately.

[Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=suaaa-maker&repository=airaudio-remote&category=integration) · [Report an issue](https://github.com/suaaa-maker/airaudio-remote/issues)

## Android playback without streaming

**You can control the current Android player from Home Assistant even when AirAudio is not streaming.** After pairing, grant the bridge notification access and start a song or video in a compatible Android app. Open **AirAudio Remote → Current player** in Home Assistant to play, pause, skip back or skip ahead. A paused player can resume while its media session is still available. Each app decides which commands it supports.

Only the AirAudio stream volume and stop controls require an active AirAudio stream. Muting the Android device also works independently.

## Setup

1. Download AirAudio Remote through HACS and restart Home Assistant. If the link does not open, add https://github.com/suaaa-maker/airaudio-remote as a custom repository of type **Integration** in HACS.
2. On Android 10 or later, sign in to the official Home Assistant Companion app. Each device needs a unique Companion name. Install the AirAudio Remote APK on that device. For streaming, also install AirAudio. Only grant notification access to software you trust. Pairing does not require a long-lived token.
3. In Home Assistant, go to **Settings → Devices & services → Add integration → AirAudio Remote** and choose the Companion device.
4. Enter the 12-digit code in the Android bridge and tap **Prepare pairing**. On older or Chinese-language builds, this is the button directly below the code field.
5. Continue in Home Assistant, then enter the four digits displayed on Android. Complete pairing within five minutes.
6. Open **AirAudio Remote** in the Home Assistant sidebar. To stream to speakers, start streaming manually in AirAudio on Android. Optional receiver controls affect the speaker’s current source. The slider is hidden when no volume is reported.

The panel follows your Home Assistant profile language. Android bridge 0.5.3 follows the Android language separately. Both use Traditional Chinese for Chinese locales and English otherwise. Bridge 0.4 is Chinese only.

## Native media controls

Select the media player belonging to the paired AirAudio Remote device on your dashboard. The remote starts idle. Press Play once to enable the full transport controls, even if Android is already playing. Combined play/pause buttons follow the last play or pause command sent by HA. Playback, mute and volume are estimates. If you change playback directly on Android, use the separate Play or Pause button in the sidebar to resync. Stop ends the AirAudio stream only.

## Updates and removal

Use HACS to update. Back up manual installations first. For removal, delete the paired entries, remove the integration in HACS and restart Home Assistant. Unpair the Android bridge separately. Keep pairing codes, credentials and HA backups private.

## License

This repository's Home Assistant integration is licensed under the [GNU General Public License version 3 only](LICENSE) (SPDX identifier GPL-3.0-only). The bridge APK is distributed separately in GitHub Releases. The third-party AirAudio app is not bundled.

---

## 繁體中文

**[下載 Android 橋接程式 APK 0.5.3](https://github.com/suaaa-maker/airaudio-remote/releases/download/0.5.3/AirAudio-Remote-v0.5.3.apk)** · 支援 Android 10 以上。請在要控制的手機或平板安裝，HA 整合另行安裝。

[在 HACS 開啟](https://my.home-assistant.io/redirect/hacs_repository/?owner=suaaa-maker&repository=airaudio-remote&category=integration) · [回報問題](https://github.com/suaaa-maker/airaudio-remote/issues)

## 不開串流也能遙控 Android 播放器

**即使沒有啟動 AirAudio 串流，也能從 HA 控制 Android 目前的播放器。** 完成配對並授予橋接程式通知存取權後，先在 Android 的播放 App 播放一首歌或一段影片，再到 HA 側欄「AirAudio Remote → 目前的播放器」，就能使用播放、暫停、上一首和下一首。暫停後只要 App 仍保留媒體工作階段，就能繼續播放。可用按鍵取決於播放 App。

本機靜音也能獨立使用。只有調整 AirAudio 串流總音量及停止串流，才需要先啟動串流。

## 安裝

1. 使用已安裝 HACS 的 Home Assistant 開啟上方連結，確認來源後按「下載」。若連結無法開啟，在 HACS 右上選單的「自訂儲存庫」加入 https://github.com/suaaa-maker/airaudio-remote ，類別選「整合」，再下載 AirAudio Remote。
2. 重啟 Home Assistant。前往「設定 → 裝置與服務 → 新增整合」，搜尋 AirAudio Remote。
3. 在同一台 Android 10 以上的裝置登入官方 HA Companion，並安裝 AirAudio Remote 橋接 APK。需要串流時再安裝 AirAudio。只對信任的 APK 授予通知存取權，此權限可存取敏感資訊。一般配對免填 HA 網址和長期權杖。
4. 在 HA 選擇裝置。把 HA 的 12 位配對碼輸入橋接程式，按「準備配對」，回 HA 按下一步，再把 Android 顯示的 4 位確認碼填回 HA。請在五分鐘內完成。每台 Companion 裝置請使用不同名稱。
5. 打開 HA 側欄 AirAudio Remote。若要串流至喇叭，請在 Android 上手動啟動 AirAudio 串流。可在整合設定挑選 HA 已有的喇叭，直接調整接收端會影響它當下的音源。沒有音量回報時不顯示滑桿。

## 原生播放器與其他面板

儀表板請選取 AirAudio Remote 配對裝置下的媒體播放器。初始顯示「待命」，即使 Android 已經在播放，也可先按一次播放，讓原生介面顯示完整控制鍵。播放／暫停共用鍵依 HA 上次送出的播放或暫停指令切換。播放、靜音和音量都是推估值。若直接在 Android 操作後不同步，可在側欄按獨立的播放或暫停鍵校正。停止鍵只會停止 AirAudio 串流。

## 更新與移除

透過 HACS 更新並依提示重啟。曾手動安裝同一整合的使用者請先備份，保留配對設定，只從同一個專案下載。若提示目錄衝突，請停止並回報，不要刪除整個 custom_components。不要把個人檔案放進整合目錄。完全移除時先在「裝置與服務」移除對應項目，再於 HACS 移除此整合並重啟。Android 端另行解除配對或移除橋接 APK。

HA 面板依個人檔案語言顯示。Android 橋接程式 0.5.3 依手機或平板語言顯示，中文環境使用繁體中文，其餘使用英文。0.4 版僅有中文。

本儲存庫的 HA 整合採用 [GPL 第 3 版](LICENSE)，Android 橋接 APK 另於 GitHub Releases 提供，不含 AirAudio 原廠程式。
