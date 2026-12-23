import AVFoundation
import Capacitor
#if APPLE_AGE && canImport(DeclaredAgeRange)
import DeclaredAgeRange
#endif
import UIKit

/// What our page cannot do for itself to feel like an app (22 December 2026; its own half is in src/lib/native.ts).
extension EverythingViewController {
    /// Once, as the web view is made (Bridge.swift).
    func feelNative() {
        // Behind the page is the phone's own paper, white or black. Without this a page loaded again flashed white in the dark.
        webView?.isOpaque = false
        // The page never scrolls as a whole, so a tap on the clock had nothing to take back to its top. The page is told, and moves
        // the list that is on the screen.
        NotificationCenter.default.addObserver(self, selector: #selector(clockTapped), name: .capacitorStatusBarTapped, object: nil)
        bridge?.registerPluginInstance(EverythingAllows())
        #if APPLE_AGE
        bridge?.registerPluginInstance(EverythingAge())
        #endif
    }

    @objc private func clockTapped() {
        bridge?.triggerWindowJSEvent(eventName: "statusTap")
    }
}

/// A plain page over Everything while it is not in front, when the open app has a PIN (a locked journal; our page says so, coverApp in
/// src/lib/native.ts). The phone takes its picture for the list of open apps as Everything is left, too soon for a page to draw a
/// cover of its own.
@MainActor enum Cover {
    static var wanted = false
    private static var sheet: UIView?

    static func put(over window: UIWindow?) {
        guard wanted, sheet == nil, let window else { return }
        let plain = UIView(frame: window.bounds)
        plain.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        plain.backgroundColor = .systemBackground
        window.addSubview(plain)
        sheet = plain
    }

    static func takeOff() {
        sheet?.removeFromSuperview()
        sheet = nil
    }
}

/// Whether the camera has been turned off for Everything in the phone's Settings. The phone's own camera screen says nothing about
/// it, so our photo sheet does, and points at choosing a photo instead (src/pieces/PhotoSheet.tsx). It never asks for anything.
/// And whether the open app has a PIN, for the cover above.
final class EverythingAllows: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "EverythingAllows"
    let jsName = "EverythingAllows"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "camera", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cover", returnType: CAPPluginReturnPromise)
    ]

    @objc func camera(_ call: CAPPluginCall) {
        let status = AVCaptureDevice.authorizationStatus(for: .video)
        call.resolve(["off": status == .denied || status == .restricted])
    }

    @objc func cover(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            Cover.wanted = on
            call.resolve()
        }
    }
}

/// Apple's own question about age, for our age screen (22 December 2026, row 2.4 of tests/launch.md; the web half is src/lib/age.ts). It
/// passes on the two ends of the range and nothing else, and says nothing at all when there is none: an iPhone before iOS 26, no Apple
/// Account, "Don't share", any error. Then the answer on our own screen stands alone.
///
/// Apple answers only an app that holds its Declared Age Range right (com.apple.developer.declared-age-range). This one does not hold it
/// yet, so none of this is in the app until it is built with APPLE_AGE: docs/notes/app-store.md, "Apple's age range".
#if APPLE_AGE
final class EverythingAge: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "EverythingAge"
    let jsName = "EverythingAge"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "range", returnType: CAPPluginReturnPromise)
    ]

    @objc func range(_ call: CAPPluginCall) {
        #if canImport(DeclaredAgeRange)
        if #available(iOS 26.0, *) {
            Task { @MainActor [weak self] in
                guard let over = self?.bridge?.viewController else { return call.resolve() }
                var ends: [String: Any] = [:]
                if case let .sharing(range)? = try? await AgeRangeService.shared.requestAgeRange(ageGates: 13, 18, in: over) {
                    if let from = range.lowerBound { ends["from"] = from }
                    if let to = range.upperBound { ends["to"] = to }
                }
                call.resolve(ends)
            }
            return
        }
        #endif
        call.resolve()
    }
}
#endif
