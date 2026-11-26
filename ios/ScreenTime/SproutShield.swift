// Shield Configuration + Shield Action extensions (target: SproutShield).
// The Sprout-branded screen shown over a blocked app, and what its buttons do.
// Reference code, not compiled yet.

import ManagedSettings
import ManagedSettingsUI
import UIKit
import UserNotifications

final class SproutShieldConfiguration: ShieldConfigurationDataSource {
    override func configuration(shielding application: Application) -> ShieldConfiguration { sprout }
    override func configuration(shielding application: Application, in category: ActivityCategory) -> ShieldConfiguration { sprout }
    override func configuration(shielding webDomain: WebDomain) -> ShieldConfiguration { sprout }

    private var sprout: ShieldConfiguration {
        ShieldConfiguration(
            backgroundBlurStyle: .systemUltraThinMaterial,
            backgroundColor: UIColor(red: 0.95, green: 0.93, blue: 1, alpha: 1),
            icon: UIImage(named: "SproutShieldIcon"),
            title: .init(text: "Time for a Sprout break", color: UIColor(red: 0.12, green: 0.11, blue: 0.21, alpha: 1)),
            subtitle: .init(text: "It’s past 6:00 AM. Draw a card and finish one break to unlock these apps until tomorrow.", color: .darkGray),
            primaryButtonLabel: .init(text: "Draw a card", color: .white),
            primaryButtonBackgroundColor: UIColor(red: 0.42, green: 0.27, blue: 0.82, alpha: 1),
            secondaryButtonLabel: .init(text: "Close", color: UIColor(red: 0.42, green: 0.27, blue: 0.82, alpha: 1))
        )
    }
}

final class SproutShieldAction: ShieldActionDelegate {
    override func handle(action: ShieldAction, for application: ApplicationToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(to: action, completionHandler)
    }
    override func handle(action: ShieldAction, for webDomain: WebDomainToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(to: action, completionHandler)
    }
    override func handle(action: ShieldAction, for category: ActivityCategoryToken, completionHandler: @escaping (ShieldActionResponse) -> Void) {
        respond(to: action, completionHandler)
    }

    /// A shield can't open another app directly, so "Take a break" posts a notification
    /// that opens Sprout straight on the Draw screen.
    private func respond(to action: ShieldAction, _ done: @escaping (ShieldActionResponse) -> Void) {
        guard action == .primaryButtonPressed else { return done(.close) }
        let content = UNMutableNotificationContent()
        content.title = "Ready for your break? 🌱"
        content.body = "Tap to draw a card and unlock your apps."
        content.userInfo = ["open": "sprout://draw"]
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: "sprout.unlock", content: content, trigger: nil))
        done(.close)
    }
}
