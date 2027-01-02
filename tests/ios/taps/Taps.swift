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

    /// Julian's walk of 1 January 2027, once round the app, for a film (cloud.py, walk): every move he called unclean. Nothing is judged here. Each line says
    /// when a press was made, so that the film can be opened there.
    func testWalk() {
        continueAfterFailure = true
        app.launch()
        guard button("You and settings").waitForExistence(timeout: 90) else { print("WALK NOTHING"); return }
        let began = Date()
        func say(_ what: String) { print("WALK \(String(format: "%.2f", Date().timeIntervalSince(began))) \(what)") }
        func tap(_ one: String, _ then: UInt32 = 3) {
            let b = button(one)
            guard b.waitForExistence(timeout: 8) else { say("MISSING \(one)"); return }
            let at = b.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
            say(one); at.press(forDuration: 0.08); sleep(then)
        }
        func drag(_ from: CGFloat, _ to: CGFloat) {
            say("drag"); let w = app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: from))
            w.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: to)), withVelocity: .default, thenHoldForDuration: 0); sleep(2)
        }
        // a sheet that the pull did not take is shut by its cross, so that the rest of the walk is filmed all the same
        func shut() { if button("Close").exists { say("STILL OPEN"); tap("Close") } }
        func side(_ from: CGFloat, _ to: CGFloat) {
            say("slide"); app.coordinate(withNormalizedOffset: CGVector(dx: from, dy: 0.45)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: to, dy: 0.45)), withVelocity: .default, thenHoldForDuration: 0); sleep(2)
        }
        sleep(4)
        for name in ["To do", "Water", "Habits", "Planner"] { tap("Open \(name)", 4); tap("Home") }
        tap("Open Habits", 4); drag(0.75, 0.25); tap("Home") // closed while it is scrolled
        tap("Open Water", 4); tap("Customi"); drag(0.505, 0.97); shut()
        tap("Settings", 2); tap("App settings"); tap("Back"); tap("Home")
        drag(0.75, 0.35); drag(0.35, 0.8)
        tap("Library look"); drag(0.505, 0.97); shut()
        tap("You and settings"); tap("Open "); tap("Home"); tap("You and settings"); drag(0.75, 0.25); tap("Settings"); tap("Back", 2); tap("Back")
        tap("Make a new"); side(0.8, 0.2); side(0.8, 0.2); side(0.2, 0.8)
        let box = app.textViews.firstMatch
        if box.waitForExistence(timeout: 5) { say("box"); box.tap(); sleep(2); box.typeText("a log for my sourdough starter"); sleep(2); drag(0.3, 0.9) } else { say("MISSING box") }
        tap("Your apps"); tap("Back")
        print("WALK END")
    }
}
