// Sprout App Block — main app side.
// Asks for Screen Time access, lets the person pick apps, locks them every day at 6:00 AM,
// and lifts the block when the day's Sprout break is finished.
//
// Needs: iOS 16+, the Family Controls capability (com.apple.developer.family-controls),
// and an App Group shared with the two extensions (SproutMonitor, SproutShield).
// Reference code: not compiled or run yet; there is no Xcode project in this repo.

import FamilyControls
import DeviceActivity
import ManagedSettings
import SwiftUI

enum AppBlockShared {
    static let appGroup = "group.app.sprout"          // change to your App Group id
    static let selectionKey = "appBlock.selection"
    static let lockHour = 6 // apps lock every day at 6:00 AM
    static let unlockedDayKey = "appBlock.unlockedDay"
    static let activity = DeviceActivityName("sprout.daily")
    static let store = ManagedSettingsStore(named: .init("sprout"))
    static var defaults: UserDefaults { UserDefaults(suiteName: appGroup)! }

    static func loadSelection() -> FamilyActivitySelection {
        guard let data = defaults.data(forKey: selectionKey),
              let selection = try? JSONDecoder().decode(FamilyActivitySelection.self, from: data) else { return .init() }
        return selection
    }

    /// Put the shield over the chosen apps, categories and websites.
    static func shield(_ s: FamilyActivitySelection) {
        store.shield.applications = s.applicationTokens.isEmpty ? nil : s.applicationTokens
        store.shield.applicationCategories = s.categoryTokens.isEmpty ? nil : .specific(s.categoryTokens)
        store.shield.webDomains = s.webDomainTokens.isEmpty ? nil : s.webDomainTokens
    }

    static func unshield() { store.clearAllSettings() }

    static var today: String { ISO8601DateFormatter.string(from: .now, timeZone: .current, formatOptions: [.withFullDate]) }
}

@MainActor
final class AppBlockManager: ObservableObject {
    @Published var authorized = AuthorizationCenter.shared.authorizationStatus == .approved
    @Published var selection = AppBlockShared.loadSelection()

    /// Shows iOS's own "“Sprout” Would Like to Access Screen Time" prompt.
    func requestAccess() async {
        do {
            try await AuthorizationCenter.shared.requestAuthorization(for: .individual)
        } catch {
            // Denied or cancelled: the app shows its "Screen Time access is off" screen.
        }
        authorized = AuthorizationCenter.shared.authorizationStatus == .approved
    }

    /// Save the choices and schedule the daily lock: 6:00 AM to midnight, every day.
    func turnOn() throws {
        AppBlockShared.defaults.set(try JSONEncoder().encode(selection), forKey: AppBlockShared.selectionKey)
        let schedule = DeviceActivitySchedule(
            intervalStart: DateComponents(hour: AppBlockShared.lockHour, minute: 0),
            intervalEnd: DateComponents(hour: 23, minute: 59),
            repeats: true
        )
        let center = DeviceActivityCenter()
        center.stopMonitoring([AppBlockShared.activity])
        try center.startMonitoring(AppBlockShared.activity, during: schedule)
        // Turned on after 6:00 AM with no break yet today? Lock right away.
        let hour = Calendar.current.component(.hour, from: .now)
        let unlocked = AppBlockShared.defaults.string(forKey: AppBlockShared.unlockedDayKey) == AppBlockShared.today
        if hour >= AppBlockShared.lockHour && !unlocked { AppBlockShared.shield(selection) }
    }

    func turnOff() {
        DeviceActivityCenter().stopMonitoring([AppBlockShared.activity])
        AppBlockShared.unshield()
    }

    /// Call when the day's break is finished: apps open until 6:00 AM tomorrow.
    func breakFinished() {
        AppBlockShared.defaults.set(AppBlockShared.today, forKey: AppBlockShared.unlockedDayKey)
        AppBlockShared.unshield()
    }
}

/// Apple's own app picker (the app never sees which apps were picked, only opaque tokens).
struct AppBlockPicker: View {
    @ObservedObject var manager: AppBlockManager
    @State private var showPicker = false

    var body: some View {
        Button("Choose apps") { showPicker = true }
            .familyActivityPicker(isPresented: $showPicker, selection: $manager.selection)
    }
}
