import UIKit
import WebKit

/// Everything never stays frozen (22 December 2026, row 1.9 of tests/launch.md).
///
/// A mini app runs in the same place as our own page, so one with a loop that never ends stops our page too, and no tap gets through.
/// Loading the page again does nothing: that is a message to the page, which it would have to read. What does end it is letting go
/// of its web view, because WebKit then closes the process behind it, stuck or not. (The WebKit of the first iOS 27 waits for the page to
/// answer before it does, by its source; there the process is left for iOS to put to sleep, and the next WebKit waits one second.) So the
/// window is given a new one. It opens on the library, where src/lib/guard.ts shows the app that was running as a still picture, with a way
/// to remove it.
///
/// Our page says it is alive every two seconds. The phone does not ask it instead: a script sent into a page from out here counts as a
/// tap, for five seconds after it on iOS before 16.6 (WebKit bug 258037), and a mini app may dial a number or ask the AI only after a real
/// one. The words that say it run in a world of their own, so no page and no mini app can see them, or speak for them.
///
/// tests/selftest.py runs both scripts below, word for word, with a stand-in for the rest; the cloud build freezes the real thing.
final class SignOfLife: NSObject, WKScriptMessageHandler {
    static let shared = SignOfLife()

    private static let alive = """
        (function () {
          var say = function () { webkit.messageHandlers.alive.postMessage(document.readyState === 'complete'); };
          say();
          addEventListener('load', say);
          setInterval(say, 2000);
        })();
        """
    /// First thing in the page that opens after a stop: what was running is what stopped us. The guard goes by that when the phone itself
    /// loads our page again, which this is not.
    private static let blame = """
        (function () {
          var was = localStorage.getItem('ev-live');
          if (was && !localStorage.getItem('ev-starting')) localStorage.setItem('ev-starting', was);
        })();
        """

    private weak var web: WKWebView?
    private var timer: Timer?
    private var heard = false // it has spoken once: a phone that is only slow to start is left alone
    private var loaded = false // and it has finished loading. Until then it may be silent for three times as long
    private var quiet = 0 // how many looks since it last spoke, one every two seconds
    private var rest = 0 // how many looks until this may be done again: never twice in a minute
    private var stopped = false // the next page opens because the one before it stopped
    #if DEBUG
    private weak var old: WKWebView? // the one that was let go of last: nothing, unless something still holds it
    #endif

    /// For each web view as it is made, before its page is loaded (Bridge.swift).
    func listen(to view: WKWebView) {
        web = view
        heard = false
        loaded = false
        quiet = 0
        let page = view.configuration.userContentController
        page.add(self, contentWorld: .defaultClient, name: "alive")
        page.addUserScript(WKUserScript(source: Self.alive, injectionTime: .atDocumentStart, forMainFrameOnly: true, in: .defaultClient))
        if stopped {
            stopped = false
            page.addUserScript(WKUserScript(source: Self.blame, injectionTime: .atDocumentStart, forMainFrameOnly: true, in: .defaultClient))
        }
        if timer == nil {
            timer = Timer.scheduledTimer(timeInterval: 2, target: self, selector: #selector(look), userInfo: nil, repeats: true)
        }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.webView === web else { return }
        heard = true
        loaded = message.body as? Bool ?? false
        quiet = 0
    }

    @objc private func look() {
        if rest > 0 { rest -= 1 }
        #if DEBUG
        // For the cloud build's notes (tests/ios/cloud.py): what each look saw. A real app says nothing.
        let seen = web?.window
        let state = seen?.windowScene?.activationState.rawValue ?? -9
        let over = seen?.rootViewController?.presentedViewController != nil
        noted("SignOfLife heard \(heard) loaded \(loaded) quiet \(quiet) rest \(rest) state \(state) over \(over) old \(old != nil)")
        #endif
        // Only while our page is what is on the screen. Behind the phone's camera or a question of its own, or with Everything put
        // away, iOS may put the page to sleep, and a page that is asleep says nothing either.
        guard heard, let window = web?.window, window.windowScene?.activationState == .foregroundActive,
              window.rootViewController?.presentedViewController == nil else {
            quiet = 0
            return
        }
        quiet += 1
        guard quiet > (loaded ? 5 : 15), rest == 0 else { return }
        rest = 30
        stopped = true
        #if DEBUG
        old = web
        #endif
        UIApplication.shared.isIdleTimerDisabled = false // the app that wanted the screen kept on is gone
        window.rootViewController = everythingView()
    }
}

#if DEBUG
/// One line in a file of the app's own, for the cloud build's notes (tests/ios/cloud.py): iOS 27 shows nobody what an app writes in its
/// log. A real app writes none.
func noted(_ line: String) {
    guard let folder = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first else { return }
    let file = folder.appendingPathComponent("seen.txt")
    let text = Data("\(Date()) \(line)\n".utf8)
    guard let end = try? FileHandle(forWritingTo: file) else {
        try? text.write(to: file)
        return
    }
    _ = try? end.seekToEnd()
    try? end.write(contentsOf: text)
    try? end.close()
}
#endif
