import AVFoundation
import Capacitor
#if APPLE_AGE && canImport(DeclaredAgeRange)
import DeclaredAgeRange
#endif
import UIKit
import UserNotifications

/// What our page cannot do for itself to feel like an app (22 December 2026; its own half is in src/lib/native.ts).
extension EverythingViewController {
    /// Once, as the web view is made (Bridge.swift).
    func feelNative() {
        // Behind the page is the phone's own paper, white or black. Without this a page loaded again flashed white in the dark.
        webView?.isOpaque = false
        let opening = Opening() // the launch screen's mark, until the first screen is drawn (Opening.swift)
        opening.frame = view.bounds
        view.addSubview(opening)
        Opening.up = opening
        // The page never scrolls as a whole, so a tap on the clock had nothing to take back to its top. The page is told, and moves
        // the list that is on the screen.
        NotificationCenter.default.addObserver(self, selector: #selector(clockTapped), name: .capacitorStatusBarTapped, object: nil)
        bridge?.registerPluginInstance(EverythingAllows())
        bridge?.registerPluginInstance(EverythingBell())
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

/// "Tally is ready", when somebody left while their app was being made and said they wanted to be told (26 December 2026; its page half is
/// ringWhenReady in src/lib/native.ts). An iPhone stops our page, but goes on with a download and wakes the app when it is over. So one is
/// begun that our server answers only once the app is written (bell, in supabase/functions/make/chain.ts), and then a notification of the
/// phone's own is shown. No push, no key, and nothing of the app is in it. When somebody swipes Everything away the phone ends the download
/// too, and nothing is said.
final class Bell: NSObject, URLSessionDownloadDelegate, @unchecked Sendable {
    static let shared = Bell()
    static let name = "com.juldeli.everything.bell"
    /// The phone's own word that it may put us to sleep again (AppDelegate).
    var asleep: (() -> Void)?

    private lazy var session: URLSession = {
        let how = URLSessionConfiguration.background(withIdentifier: Bell.name)
        how.isDiscretionary = false
        how.sessionSendsLaunchEvents = true
        how.timeoutIntervalForResource = 30 * 60
        return URLSession(configuration: how, delegate: self, delegateQueue: .main)
    }()

    /// As the app is woken for it, so that what has come is heard.
    func wake() { _ = session }

    /// `note` is what the notification says, and what is asked of our server, to ask it again.
    private struct Note: Codable {
        let url: String
        let body: String
        let title: String
        let text: String
        let tries: Int
    }

    func ring(url: String, body: String, title: String, text: String) {
        hush { [weak self] in self?.begin(Note(url: url, body: body, title: title, text: text, tries: 0)) }
    }

    private func begin(_ note: Note) {
        guard let url = URL(string: note.url), let kept = try? JSONEncoder().encode(note) else { return }
        var ask = URLRequest(url: url)
        ask.httpMethod = "POST"
        ask.setValue("text/plain", forHTTPHeaderField: "Content-Type")
        ask.httpBody = Data(note.body.utf8)
        let task = session.downloadTask(with: ask)
        task.taskDescription = String(data: kept, encoding: .utf8)
        task.resume()
    }

    /// Somebody is looking again: nothing is to be said, and what was said goes.
    func hush(then: (@Sendable () -> Void)? = nil) {
        UNUserNotificationCenter.current().removeDeliveredNotifications(withIdentifiers: [Bell.name])
        session.getAllTasks { tasks in
            tasks.forEach { $0.cancel() }
            DispatchQueue.main.async { then?() }
        }
    }

    private func note(of task: URLSessionTask) -> Note? {
        guard let kept = task.taskDescription else { return nil }
        return try? JSONDecoder().decode(Note.self, from: Data(kept.utf8))
    }

    func urlSession(_ session: URLSession, downloadTask: URLSessionDownloadTask, didFinishDownloadingTo location: URL) {
        guard let note = note(of: downloadTask), let data = try? Data(contentsOf: location),
              let said = try? JSONSerialization.jsonObject(with: data) as? [String: Any], let state = said["state"] as? String else { return }
        if state == "done" {
            show(note)
        } else if state == "writing", note.tries < 4 {
            begin(Note(url: note.url, body: note.body, title: note.title, text: note.text, tries: note.tries + 1))
        }
    }

    /// Never over the app itself: there the page says it.
    private func show(_ note: Note) {
        guard UIApplication.shared.applicationState != .active else { return }
        let what = UNMutableNotificationContent()
        what.title = note.title
        what.body = note.text
        what.sound = .default
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: Bell.name, content: what, trigger: nil))
    }

    func urlSessionDidFinishEvents(forBackgroundURLSession session: URLSession) {
        asleep?()
        asleep = nil
    }
}

final class EverythingBell: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "EverythingBell"
    let jsName = "EverythingBell"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "ring", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "hush", returnType: CAPPluginReturnPromise)
    ]

    @objc func ring(_ call: CAPPluginCall) {
        let (url, body, title, text) = (call.getString("url") ?? "", call.getString("body") ?? "", call.getString("title") ?? "", call.getString("text") ?? "")
        // Only ever our own server.
        guard url.hasPrefix("https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/"), !title.isEmpty else { return call.reject("no") }
        DispatchQueue.main.async {
            Bell.shared.ring(url: url, body: body, title: title, text: text)
            call.resolve()
        }
    }

    @objc func hush(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            Bell.shared.hush()
            call.resolve()
        }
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
        CAPPluginMethod(name: "cover", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "screen", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "opened", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "kept", returnType: CAPPluginReturnPromise)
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

    /// Everything our page keeps in files (src/lib/files.ts), in one answer. It asked for each file by itself, and every start waited for as many
    /// questions and answers as there were things kept (30 December 2026). A file that cannot be read is left out, as there. `full`: how many there are.
    @objc func kept(_ call: CAPPluginCall) {
        guard let dir = call.getString("dir"), !dir.contains("/"), !dir.contains("..") else { return call.reject("no folder") }
        DispatchQueue.global(qos: .userInitiated).async {
            let files = FileManager.default
            guard let home = files.urls(for: .documentDirectory, in: .userDomainMask).first,
                  let all = try? files.contentsOfDirectory(at: home.appendingPathComponent(dir), includingPropertiesForKeys: nil) else { return call.reject("no folder") }
            var names: [String] = [], texts: [String] = []
            for f in all where f.pathExtension == "json" {
                guard let t = try? String(contentsOf: f, encoding: .utf8) else { continue }
                names.append(f.lastPathComponent)
                texts.append(t)
            }
            call.resolve(["names": names, "texts": texts])
        }
    }

    /// Our first screen is drawn (src/lib/native.ts, `opened`): where its full stop is, and its colour.
    @objc func opened(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let up = Opening.up else { return call.resolve() }
            var to: CGRect?
            if let x = call.getDouble("x"), let y = call.getDouble("y"), let d = call.getDouble("d") { to = CGRect(x: x - d / 2, y: y - d / 2, width: d, height: d) }
            var colour: UIColor?
            if let r = call.getDouble("r"), let g = call.getDouble("g"), let b = call.getDouble("b") { colour = UIColor(red: r / 255, green: g / 255, blue: b / 255, alpha: 1) }
            up.go(to: to, colour: colour) { call.resolve() }
        }
    }

    /// For src/lib/felt.ts, which counts how smoothly our moves go: a page cannot tell any of the three. The browser calls every iPhone since iOS 26
    /// "18", and in Low Power Mode it draws at half speed.
    @objc func screen(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            let at = ProcessInfo.processInfo.operatingSystemVersion
            call.resolve([
                "ios": "\(at.majorVersion).\(at.minorVersion)",
                "hz": self?.bridge?.viewController?.view.window?.screen.maximumFramesPerSecond ?? 0,
                "low": ProcessInfo.processInfo.isLowPowerModeEnabled
            ])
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
