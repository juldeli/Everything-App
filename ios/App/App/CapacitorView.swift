import UIKit

/// Everything's web view, with its locks on (Bridge.swift). Made here and nowhere else; SceneDelegate.swift puts it in the window.
/// scripts/ios-check.mjs reads this file, so a change that opened a plain web view instead would not go unseen.
@MainActor func everythingView() -> UIViewController {
    EverythingViewController()
}
