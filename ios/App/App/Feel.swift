import AVFoundation
import Capacitor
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
    }

    @objc private func clockTapped() {
        bridge?.triggerWindowJSEvent(eventName: "statusTap")
    }
}

/// Whether the camera has been turned off for Everything in the phone's Settings. The phone's own camera screen says nothing about
/// it, so our photo sheet does, and points at choosing a photo instead (src/pieces/PhotoSheet.tsx). It never asks for anything.
final class EverythingAllows: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "EverythingAllows"
    let jsName = "EverythingAllows"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "camera", returnType: CAPPluginReturnPromise)]

    @objc func camera(_ call: CAPPluginCall) {
        let status = AVCaptureDevice.authorizationStatus(for: .video)
        call.resolve(["off": status == .denied || status == .restricted])
    }
}
