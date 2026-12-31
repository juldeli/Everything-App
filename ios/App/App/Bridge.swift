import Capacitor
import CoreHaptics
import CoreLocation
import StoreKit
import UIKit
import WebKit

/// Everything's web view, with three locks a page cannot give itself (22 December 2026; the rest are in src/lib/seal.ts).
///
/// 1. Only our own page may talk to the phone. Capacitor listens to the whole web view, and every mini app runs in a frame
///    inside it, so without this a mini app could call any native plug-in by name: a web request to anywhere, our files,
///    notifications, where the phone is, and the one that listens ("SpeechRecognition", behind the microphone in our own boxes).
/// 2. A frame never goes to an address. Capacitor lets a frame load any site; ours only ever hold a page we hand over.
/// 3. No page may have the live camera, the microphone or the motion sensors. Capacitor says yes to any page that asks. Our own page
///    does not get the sound either: the plug-in listens, Apple turns it into words, and only the words come to our page
///    (src/lib/dictate.ts, 23 December 2026).
///
/// tests/ios/escape.html tries the first two, and that plug-in by name, on a simulated iPhone at every push, with the locks off (it must get out, or the test
/// proves nothing) and with them on (.github/workflows/ios.yml).
final class EverythingViewController: CAPBridgeViewController {
    private var asks: OurAnswers? // kept here, because a web view does not keep hold of the one it asks

    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        feelNative() // Feel.swift
        #if DEBUG
        // The test's own control run, on a simulator only: -EscapeControl YES leaves the locks off.
        if UserDefaults.standard.bool(forKey: "EscapeControl") { return }
        #endif
        bridge?.registerPluginInstance(EverythingShell())
        guard let web = webView else { return }
        let messages = web.configuration.userContentController
        let capacitor = web.navigationDelegate as? WKScriptMessageHandler
        // Taken away first: if Capacitor ever changes so that its own listener cannot be found, nobody can reach the phone,
        // rather than everybody.
        messages.removeScriptMessageHandler(forName: "bridge")
        if let capacitor { messages.add(OurPageOnly(next: capacitor), name: "bridge") }
        asks = OurAnswers(next: web.uiDelegate as? NSObject)
        web.uiDelegate = asks
        // Pounds or kilos, as this phone is set (Settings, General, Language & Region): src/lib/units.ts. For our own page only, before it is read.
        let system = Locale.current.measurementSystem
        let way = system == .us ? "us" : system == .uk ? "uk" : "metric"
        let money = Locale.current.currency?.identifier ?? ""
        let place = Locale.current.region?.identifier ?? "" // the country: who to call, and what a web page can only guess (31 December 2026)
        let clock = (DateFormatter.dateFormat(fromTemplate: "j", options: 0, locale: .current) ?? "").contains("a") ? "12" : "24"
        let buzz = CHHapticEngine.capabilitiesForHardware().supportsHaptics // no iPad has one: then You has no switch for it (src/lib/track.ts)
        messages.addUserScript(WKUserScript(source: "window.phoneUnits='\(way)';window.phoneMoney='\(money)';window.phonePlace='\(place)';window.phoneFirst='\(Calendar.current.firstWeekday)';window.phoneClock='\(clock)';window.phoneBuzz=\(buzz)", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        SignOfLife.shared.listen(to: web) // a page that stops answering is let go, and a new one opened (SignOfLife.swift)
    }

    /// On an iPad this app is a window the size of a phone, and since iPadOS 26 that window has three buttons of its own over its top left
    /// corner. In the pictures of 22 December they covered the first letters of "Everything", the name of an open app, and the cross of one
    /// being made. Our page keeps clear of the clock by itself (env(safe-area-inset-top)), so on an iPad it is told that the top goes as
    /// deep as those buttons. Row 9.1 of tests/launch.md.
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard #available(iOS 26.0, *), UIDevice.current.model.hasPrefix("iPad"), let window = view.window else { return }
        let clear = window.edgeInsets(for: .safeArea(cornerAdaptation: .vertical)).top
        let deeper = max(0, clear - window.safeAreaInsets.top)
        #if DEBUG
        // For the cloud build's notes (tests/ios/cloud.py): what this iPad answers. A real app says nothing.
        noted("iPad corner \(clear) clock \(window.safeAreaInsets.top) deeper \(deeper) window \(window.bounds.size)")
        #endif
        if abs(additionalSafeAreaInsets.top - deeper) > 0.5 { additionalSafeAreaInsets.top = deeper }
    }
}

/// Passes on what our own page says to the phone, and drops anything said by a frame.
private final class OurPageOnly: NSObject, WKScriptMessageHandler {
    private weak var next: WKScriptMessageHandler?

    init(next: WKScriptMessageHandler) {
        self.next = next
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame else { return }
        next?.userContentController(controller, didReceive: message)
    }
}

/// Answers what the web view asks: no to the live camera, the microphone and the motion sensors, whichever page wants them.
/// Nothing here needs them: a photo is taken on the phone's own camera screen, which our photo sheet opens
/// (src/pieces/PhotoSheet.tsx). Everything else it asks goes on to Capacitor, as it did.
private final class OurAnswers: NSObject, WKUIDelegate {
    nonisolated(unsafe) private weak var next: NSObject?

    init(next: NSObject?) {
        self.next = next
    }

    override func responds(to selector: Selector!) -> Bool {
        super.responds(to: selector) || (next?.responds(to: selector) ?? false)
    }

    override func forwardingTarget(for selector: Selector!) -> Any? {
        next
    }

    func webView(
        _ webView: WKWebView,
        requestMediaCapturePermissionFor origin: WKSecurityOrigin,
        initiatedByFrame frame: WKFrameInfo,
        type: WKMediaCaptureType,
        decisionHandler: @escaping (WKPermissionDecision) -> Void
    ) {
        decisionHandler(.deny)
    }

    func webView(
        _ webView: WKWebView,
        requestDeviceOrientationAndMotionPermissionFor origin: WKSecurityOrigin,
        initiatedByFrame frame: WKFrameInfo,
        decisionHandler: @escaping (WKPermissionDecision) -> Void
    ) {
        decisionHandler(.deny)
    }
}

/// What the shell itself does for Everything's page.
///
/// - Refuses every address a frame tries to go to. A mini app's own page has none ("about:srcdoc").
/// - Keeps the screen on while an app that asked for it is open (src/lib/awake.ts).
/// - Says where the phone is, while our running or golf app is open and measuring (src/lib/native.ts).
private final class EverythingShell: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "EverythingShell"
    let jsName = "EverythingShell"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "awake", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stars", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "placeStart", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "placeStop", returnType: CAPPluginReturnPromise)
    ]
    private var place: Place?

    override func shouldOverrideLoad(_ navigationAction: WKNavigationAction) -> NSNumber? {
        guard let frame = navigationAction.targetFrame, !frame.isMainFrame else { return nil }
        let scheme = navigationAction.request.url?.scheme?.lowercased() ?? "about"
        return scheme == "about" ? nil : NSNumber(value: true)
    }

    @objc func awake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }

    /// Apple's own star box (src/lib/stars.ts says when). Apple decides whether it is shown, three times a year at most, and never in TestFlight.
    @objc func stars(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            if let scene = self?.bridge?.viewController?.view.window?.windowScene, scene.activationState == .foregroundActive {
                AppStore.requestReview(in: scene)
            }
            call.resolve()
        }
    }

    @objc func placeStart(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            guard let self else { return call.resolve() }
            let place = self.place ?? Place()
            self.place = place
            place.start { [weak self] what in self?.notifyListeners("place", data: what) }
            call.resolve()
        }
    }

    @objc func placeStop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in
            self?.place?.stop()
            call.resolve()
        }
    }
}

/// Where the phone is, "while using" only: no background, no "always" (Apple's rules 2.5.4 and 4.7.2). The screen is kept on
/// during a run, so it goes on measuring. Asked for by our own page alone, and handed by it to the one app that is open.
private final class Place: NSObject, CLLocationManagerDelegate {
    private let manager = CLLocationManager()
    private var say: (([String: Any]) -> Void)?

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        manager.distanceFilter = 3
        manager.activityType = .fitness
        manager.pausesLocationUpdatesAutomatically = false
    }

    func start(_ say: @escaping ([String: Any]) -> Void) {
        self.say = say
        switch manager.authorizationStatus {
        case .notDetermined: manager.requestWhenInUseAuthorization()
        case .denied, .restricted: say(["error": "denied"])
        default: manager.startUpdatingLocation()
        }
    }

    func stop() {
        say = nil
        manager.stopUpdatingLocation()
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        guard let say else { return }
        switch manager.authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse: manager.startUpdatingLocation()
        case .denied, .restricted: say(["error": "denied"])
        default: break
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        for at in locations where at.horizontalAccuracy >= 0 {
            var what: [String: Any] = [
                "lat": at.coordinate.latitude, "lon": at.coordinate.longitude,
                "acc": at.horizontalAccuracy, "t": at.timestamp.timeIntervalSince1970 * 1000
            ]
            if at.verticalAccuracy > 0 { what["alt"] = at.altitude }
            if at.speed >= 0 { what["spd"] = at.speed }
            say?(what)
        }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        let why = (error as? CLError)?.code
        if why == .denied { say?(["error": "denied"]) } else if why != .locationUnknown { say?(["error": "unavailable"]) }
    }
}
