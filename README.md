# AirAudio Remote

Control AirAudio stream volume, Android playback and local mute from Home Assistant. Each paired Android device gets its own remote and an optional list of receiver volume controls. Independent community project. AirAudio itself is not included. Music Assistant is optional.

[Open in HACS · 在 HACS 開啟](https://my.home-assistant.io/redirect/hacs_repository/?owner=suaaa-maker&repository=airaudio-remote&category=integration) · [Report an issue](https://github.com/suaaa-maker/airaudio-remote/issues)

**目前僅發布 HA 整合，Android 橋接 APK 尚未公開。新使用者需等候橋接程式發布才能完成配對。**

## 安裝

1. 使用已安裝 HACS 的 Home Assistant 開啟上方連結，確認來源後按「下載」。若連結無法開啟，在 HACS 右上選單的「自訂儲存庫」加入 https://github.com/suaaa-maker/airaudio-remote ，類別選「整合」，再下載 AirAudio Remote。
2. 重啟 Home Assistant。前往「設定 → 裝置與服務 → 新增整合」，搜尋 AirAudio Remote。
3. 同一台 Android 10 以上的裝置需有 AirAudio、已登入的官方 HA Companion，以及AirAudio Remote 橋接 APK（目前限既有測試者）。只對信任的 APK 授予通知存取權，此權限可存取敏感資訊。一般配對免填 HA 網址和長期權杖。
4. 在 HA 選擇裝置。把 HA 的 12 位配對碼輸入橋接程式，按「準備配對」，回 HA 按下一步，再把 Android 顯示的 4 位確認碼填回 HA。請在五分鐘內完成。每台 Companion 裝置請使用不同名稱。
5. 打開 HA 側欄 AirAudio Remote。串流請從 Android 手動啟動。可在整合設定挑選 HA 已有的喇叭，直接調整接收端會影響它當下的音源。沒有音量回報時不顯示滑桿。

## 更新與移除

透過 HACS 更新並依提示重啟。曾手動安裝同一整合的使用者請先備份，保留配對設定，只從同一個專案下載。若提示目錄衝突，請停止並回報，不要刪除整個 custom_components。不要把個人檔案放進整合目錄。完全移除時先在「裝置與服務」移除對應項目，再於 HACS 移除此整合並重啟。Android 端另行解除配對或移除橋接 APK。

## Setup

Use the HACS link above, download the integration and restart Home Assistant. The Android bridge APK is not publicly available yet. Pairing requires an existing test installation on Android 10 or newer with AirAudio and the official HA Companion app. Notification access is powerful. Only grant it to software you trust. In Settings → Devices & services add AirAudio Remote, select the Companion device, enter the 12 digits on Android, tap 準備配對 and confirm the four digits in HA. Start streaming on Android. Open the sidebar panel for controls.

The remote sends commands through Companion and may report unknown state. Receiver controls affect the speaker’s current source. Protect your pairing code and HA backups. Never attach credentials, notification payloads or pairing screenshots to an issue. Use HACS for updates. For removal delete paired entries, remove the HACS download and restart HA. Unpair the Android bridge separately.
