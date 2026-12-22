import Capacitor
import UIKit

/// The app's window (22 December 2026). It belongs to UIKit and no longer to SwiftUI: the phone asks the window's own controller
/// whether the clock and battery should be drawn black or white, and under SwiftUI it never asked ours, so over most apps in dark
/// mode they could not be read (src/lib/native.ts says which, for each screen). A tapped link or reminder goes on to Capacitor,
/// as before.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard session.role == .windowApplication, let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.backgroundColor = .systemBackground
        window.rootViewController = everythingView()
        self.window = window
        window.makeKeyAndVisible()
        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    /// On an iPad our window has three buttons of its own over its top left corner (iPadOS 26). They are asked to take as little of our page
    /// as they can; what they still take, the page keeps clear of (viewDidLayoutSubviews, in Bridge.swift).
    @available(iOS 26.0, *)
    func preferredWindowingControlStyle(for windowScene: UIWindowScene) -> UIWindowScene.WindowingControlStyle {
        .minimal
    }

    /// A locked journal is not to be read in the list of open apps (Cover, in Feel.swift).
    func sceneWillResignActive(_ scene: UIScene) {
        Cover.put(over: window)
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        Cover.takeOff()
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
