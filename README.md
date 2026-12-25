# AirAudio Remote

Control AirAudio stream volume, Android playback and local mute from Home Assistant. Each paired Android device has its own remote and optional receiver controls. Music Assistant is optional. This community project is independent of AirAudio.

**The Android bridge APK is not public yet.** Pairing requires an existing test installation. The Home Assistant integration alone cannot capture audio or control Android.

[Open in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=suaaa-maker&repository=airaudio-remote&category=integration) · [Report an issue](https://github.com/suaaa-maker/airaudio-remote/issues)

## Setup

1. Download AirAudio Remote through HACS and restart Home Assistant. If the link does not open, add https://github.com/suaaa-maker/airaudio-remote as a custom repository of type **Integration** in HACS.
2. On Android 10 or later, sign in to the official Home Assistant Companion app. Each device needs a unique Companion name. Install AirAudio and the test bridge on the same device. Only grant notification access to software you trust. Pairing does not require a long-lived token.
3. In Home Assistant, go to **Settings → Devices & services → Add integration → AirAudio Remote** and choose the Companion device.
4. Enter the 12-digit code in the Android bridge and tap **Prepare pairing**. On older or Chinese-language builds, this is the button directly below the code field.
5. Continue in Home Assistant, then enter the four digits displayed on Android. Complete pairing within five minutes.
6. Start streaming in AirAudio on Android, then open **AirAudio Remote** in the Home Assistant sidebar. Optional receiver controls affect the speaker’s current source. The slider is hidden when no volume is reported.

The panel follows your Home Assistant profile language. Android bridge 0.4.1 follows the Android language separately. Both use Traditional Chinese for Chinese locales and English otherwise. Bridge 0.4 is Chinese only.

## Updates and removal

Use HACS to update. Back up manual installations first. For removal, delete the paired entries, remove the integration in HACS and restart Home Assistant. Unpair the Android bridge separately. The remote may report an unknown state because commands go through Companion without playback feedback. Keep pairing codes, credentials and HA backups private.

## License

This repository's Home Assistant integration is licensed under the [GNU General Public License version 3 only](LICENSE) (SPDX identifier GPL-3.0-only). The separate Android bridge and third-party AirAudio app are not included.

---

## 繁體中文

**目前只公開 HA 整合，Android 橋接 APK 尚未發布。配對需要已安裝測試版的裝置。**

[在 HACS 開啟](https://my.home-assistant.io/redirect/hacs_repository/?owner=suaaa-maker&repository=airaudio-remote&category=integration) · [回報問題](https://github.com/suaaa-maker/airaudio-remote/issues)

## 安裝

1. 使用已安裝 HACS 的 Home Assistant 開啟上方連結，確認來源後按「下載」。若連結無法開啟，在 HACS 右上選單的「自訂儲存庫」加入 https://github.com/suaaa-maker/airaudio-remote ，類別選「整合」，再下載 AirAudio Remote。
2. 重啟 Home Assistant。前往「設定 → 裝置與服務 → 新增整合」，搜尋 AirAudio Remote。
3. 同一台 Android 10 以上的裝置需有 AirAudio、已登入的官方 HA Companion，以及 AirAudio Remote 橋接 APK（目前限既有測試者）。只對信任的 APK 授予通知存取權，此權限可存取敏感資訊。一般配對免填 HA 網址和長期權杖。
4. 在 HA 選擇裝置。把 HA 的 12 位配對碼輸入橋接程式，按「準備配對」，回 HA 按下一步，再把 Android 顯示的 4 位確認碼填回 HA。請在五分鐘內完成。每台 Companion 裝置請使用不同名稱。
5. 打開 HA 側欄 AirAudio Remote。串流請從 Android 手動啟動。可在整合設定挑選 HA 已有的喇叭，直接調整接收端會影響它當下的音源。沒有音量回報時不顯示滑桿。

## 更新與移除

透過 HACS 更新並依提示重啟。曾手動安裝同一整合的使用者請先備份，保留配對設定，只從同一個專案下載。若提示目錄衝突，請停止並回報，不要刪除整個 custom_components。不要把個人檔案放進整合目錄。完全移除時先在「裝置與服務」移除對應項目，再於 HACS 移除此整合並重啟。Android 端另行解除配對或移除橋接 APK。

HA 面板依個人檔案語言顯示。Android 橋接程式 0.4.1 依手機或平板語言顯示，中文環境使用繁體中文，其餘使用英文。0.4 版僅有中文。

本儲存庫的 HA 整合採用 [GPL 第 3 版](LICENSE)，不包含獨立的 Android 橋接程式或 AirAudio 原廠程式。
