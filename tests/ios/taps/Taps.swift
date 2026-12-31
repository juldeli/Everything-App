import XCTest

/// A finger on the finished app, on a simulated iPhone (tests/ios/cloud.py, taps): how many presses each button takes. A browser on a computer sends a click
/// for every press; an iPhone doesn't (src/lib/sure.ts). Every line begins with TAPS, and cloud.py reads those.
final class Taps: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.juldeli.everything")
    func button(_ says: String) -> XCUIElement { app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", says)).firstMatch }

    /// Presses `one` for so long until `there` is on the screen: how often it took, 0 when five were not enough.
    func presses(_ one: String, _ secs: Double, until there: String) -> Int {
        let b = button(one)
        guard b.waitForExistence(timeout: 20) else { print("TAPS MISSING \(one)"); return -1 }
        let at = b.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)) // where it stands now: a second press goes to the same place
        for n in 1...5 {
            at.press(forDuration: secs)
            if button(there).waitForExistence(timeout: 2.5) { return n }
        }
        return 0
    }

    func testPresses() {
        continueAfterFailure = true
        app.launch()
        guard button("You and settings").waitForExistence(timeout: 90) else { print("TAPS NOTHING \(app.debugDescription.prefix(6000))"); return }
        sleep(3)
        for secs in [0.03, 0.09, 0.16, 0.25] {
            for name in ["To do", "Water", "Habits"] {
                let there = presses("Open \(name)", secs, until: "Home")
                sleep(2)
                let back = presses("Home", secs, until: "You and settings")
                sleep(2)
                print("TAPS open \(secs) \(name) \(there)")
                print("TAPS home \(secs) \(name) \(back)")
            }
            print("TAPS you \(secs) - \(presses("You and settings", secs, until: "Back"))")
            sleep(1)
            print("TAPS back \(secs) - \(presses("Back", secs, until: "You and settings"))")
            sleep(1)
        }
        print("TAPS END")
    }
}
