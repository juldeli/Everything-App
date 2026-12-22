import Capacitor
import UIKit
import WebKit

/// Everything's web view, with two locks a page cannot give itself (22 December 2026; the rest are in src/lib/seal.ts).
///
/// 1. Only our own page may talk to the phone. Capacitor listens to the whole web view, and every mini app runs in a frame
///    inside it, so without this a mini app could call any native plug-in by name: a web request to anywhere, our files,
///    notifications, where the phone is.
/// 2. A frame never goes to an address. Capacitor lets a frame load any site; ours only ever hold a page we hand over.
///
/// tests/ios/escape.html tries both on a simulated iPhone at every push, with the locks off (it must get out, or the test
/// proves nothing) and with them on (.github/workflows/ios.yml).
final class EverythingViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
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

/// What the shell itself does for Everything's page.
///
/// - Refuses every address a frame tries to go to. A mini app's own page has none ("about:srcdoc").
/// - Keeps the screen on while an app that asked for it is open (src/lib/awake.ts).
private final class EverythingShell: CAPInstancePlugin, CAPBridgedPlugin {
    let identifier = "EverythingShell"
    let jsName = "EverythingShell"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "awake", returnType: CAPPluginReturnPromise)]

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
}
