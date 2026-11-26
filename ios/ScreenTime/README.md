# Sprout App Block on iPhone (Screen Time)

The web prototype simulates App Block. A real iPhone app needs Apple's Screen Time API, which only
native iOS apps can use. These Swift files are a **starting point** for that app.
They haven't been compiled or run, because there's no Xcode project in this repo yet.

## How it maps to the prototype

| Prototype | iPhone |
|---|---|
| "“Sprout” Would Like to Access Screen Time" prompt | `AuthorizationCenter.shared.requestAuthorization(for: .individual)` shows the real one |
| Choose Activities list | Apple's `FamilyActivityPicker` (Sprout only gets private tokens, never app names) |
| Apps lock at 6:00 AM | `DeviceActivityCenter.startMonitoring` with a daily 6:00 AM–midnight schedule; `SproutMonitor.intervalDidStart` sets `ManagedSettingsStore.shield` |
| Block screen ("Time for a Sprout break") | `SproutShieldConfiguration` (Apple draws it, Sprout picks icon, words, colours) |
| "Take a break" button | `SproutShieldAction` → notification that opens Sprout on Draw |
| Draw a card + finish a break → unlocked for today | `AppBlockManager.breakFinished()` clears the shield and remembers the day |
| Midnight | `SproutMonitor.intervalDidEnd` clears the shield; it locks again at 6:00 AM |

## Setup in Xcode

1. Targets: the Sprout app, a **Device Activity Monitor** extension (`SproutMonitor.swift`),
   a **Shield Configuration** extension and a **Shield Action** extension (`SproutShield.swift`).
2. Add the **Family Controls** capability to the app and all extensions.
3. Add one **App Group** (e.g. `group.app.sprout`) to all targets and put `AppBlockShared` in a file shared by them.
4. Add a `SproutShieldIcon` image to the shield extension.
5. Before App Store release, request the Family Controls (Distribution) entitlement from Apple.
   It works on your own device for development without it.

Notes: Screen Time APIs don't run in the iOS Simulator reliably. Test on a real iPhone.
A shield can't launch an app by itself, which is why "Take a break" goes through a notification.
