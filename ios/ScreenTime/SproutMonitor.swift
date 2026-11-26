// Device Activity Monitor extension (target: SproutMonitor).
// iOS runs this in the background: at 6:00 AM every day it locks the picked apps, unless the
// day's Sprout break is already done. At midnight it clears the lock so the night stays open
// until the next 6:00 AM. Reference code, not compiled yet.

import DeviceActivity
import ManagedSettings
import FamilyControls
import Foundation

final class SproutMonitor: DeviceActivityMonitor {
    /// 6:00 AM: lock the apps until today's break is finished.
    override func intervalDidStart(for activity: DeviceActivityName) {
        super.intervalDidStart(for: activity)
        if AppBlockShared.defaults.string(forKey: AppBlockShared.unlockedDayKey) == AppBlockShared.today { return }
        AppBlockShared.shield(AppBlockShared.loadSelection())
    }

    /// Midnight: a new day. Apps stay open until 6:00 AM, when they lock again.
    override func intervalDidEnd(for activity: DeviceActivityName) {
        super.intervalDidEnd(for: activity)
        AppBlockShared.unshield()
    }
}
