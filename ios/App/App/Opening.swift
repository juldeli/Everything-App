import UIKit

/// The first second, as one move (29 December 2026; Julian: "startup animation ... nothing is smooth").
///
/// Until 0.103 a start was four pictures cut together: the phone's empty launch screen, our empty page, the mark that began to build itself
/// after a fifth of a second, and then the first screen, which took its place in a single frame wherever the mark had got to. Now the launch
/// screen shows the finished mark (LaunchScreen.storyboard, LaunchMark), this lies over the page with the very same mark in the very same
/// place, and once the first screen is drawn the paper and the letters go and the full stop flies to where it belongs on that screen.
/// The page can be used from the moment it is there: a tap goes through this.
///
/// Nothing here is drawn by the page, so it does not matter how busy that is. The way it goes is Family's ("we fly instead of teleport",
/// benji.org/family-values), with the spring and the curve that the same full stop has between the library and an app (src/lib/stop.ts).
/// design/motion-sources.md.
final class Opening: UIView {
    /// The one that is up. The page that opens after a stop (SignOfLife.swift) gets one of its own.
    static weak var up: Opening?

    private static let spring = 2 * Double.pi / (0.5 * 1.2) // OMEGA in src/lib/flight.ts
    private static let size = CGSize(width: 64, height: 58) // as in LaunchScreen.storyboard and index.html
    private static let bars = [ // the mark in index.html, in its own numbers
        CGRect(x: 256.1, y: 286.7, width: 113, height: 450.6), CGRect(x: 365, y: 286.7, width: 217.8, height: 96.1),
        CGRect(x: 365, y: 456, width: 182.7, height: 91), CGRect(x: 365, y: 641.2, width: 222.2, height: 96.1)
    ]
    private static let stop = CGRect(x: 634.6, y: 604, width: 133.2, height: 133.2)

    private let paper = UIView()
    private let letters = CAShapeLayer()
    private let dot = CAShapeLayer()
    private var gone = false

    init() {
        super.init(frame: .zero)
        isUserInteractionEnabled = false
        accessibilityElementsHidden = true
        autoresizingMask = [.flexibleWidth, .flexibleHeight]
        paper.backgroundColor = .systemBackground
        paper.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        addSubview(paper)
        paper.layer.addSublayer(letters)
        layer.addSublayer(dot)
        ink()
        // Something to look at only when a start takes long. And whatever happens to the page, this never stays.
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.9) { [weak self] in self?.hop() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 12) { [weak self] in self?.go(to: nil, colour: nil) {} }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("made in code") }

    override func traitCollectionDidChange(_ before: UITraitCollection?) {
        super.traitCollectionDidChange(before)
        ink()
    }

    private func ink() {
        let dark = traitCollection.userInterfaceStyle == .dark
        bare {
            letters.fillColor = (dark ? UIColor.white : UIColor.black).cgColor
            dot.fillColor = UIColor(red: 1, green: dark ? 106 / 255 : 90 / 255, blue: dark ? 77 / 255 : 60 / 255, alpha: 1).cgColor
        }
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        guard !gone else { return }
        let k = Self.size.width / 525
        let from = CGPoint(x: (bounds.width - Self.size.width) / 2 - 250 * k, y: (bounds.height - Self.size.height) / 2 + (Self.size.height - 475 * k) / 2 - 270 * k)
        let place = { (r: CGRect) in CGRect(x: from.x + r.minX * k, y: from.y + r.minY * k, width: r.width * k, height: r.height * k) }
        bare {
            // A layer made by hand is drawn at one point to a pixel unless it is told what screen it is on, and its edges are soft.
            let fine = max(traitCollection.displayScale, 2)
            letters.contentsScale = fine
            dot.contentsScale = fine
            let shape = UIBezierPath()
            Self.bars.forEach { shape.append(UIBezierPath(rect: place($0))) }
            letters.path = shape.cgPath
            let r = place(Self.stop)
            dot.bounds = CGRect(origin: .zero, size: r.size)
            dot.position = CGPoint(x: r.midX, y: r.midY)
            dot.path = UIBezierPath(ovalIn: dot.bounds).cgPath
        }
    }

    /// Without the quarter of a second a layer takes over every change by itself.
    private func bare(_ change: () -> Void) {
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        change()
        CATransaction.commit()
    }

    /// The hop of index.html (bt-hop), number for number.
    private func hop() {
        guard !gone, !UIAccessibility.isReduceMotionEnabled else { return }
        let up = CAKeyframeAnimation(keyPath: "transform.translation.y")
        up.values = [0, -1.15 * dot.bounds.height, 0, 0]
        up.keyTimes = [0, 0.28, 0.52, 1]
        up.timingFunctions = [CAMediaTimingFunction(controlPoints: 0.2, 0.7, 0.4, 1), CAMediaTimingFunction(controlPoints: 0.6, 0, 0.8, 0.3), CAMediaTimingFunction(name: .linear)]
        up.duration = 1.5
        up.repeatCount = .infinity
        dot.add(up, forKey: "hop")
    }

    /// The first screen is drawn. `to`: where its own full stop is, in the points of the page; with none, or with less motion, all of it fades.
    /// `landed` is called when the full stop lies on that one.
    func go(to place: CGRect?, colour: UIColor?, landed: @escaping () -> Void) {
        guard !gone else { return landed() }
        gone = true
        UIView.animate(withDuration: 0.2, delay: 0, options: .curveEaseOut) { self.paper.alpha = 0 }
        guard let place, place.width > 0, dot.bounds.width > 0, !UIAccessibility.isReduceMotionEnabled else {
            UIView.animate(withDuration: 0.2, animations: { self.alpha = 0 }, completion: { _ in
                self.removeFromSuperview()
                landed()
            })
            return
        }
        let lift = (dot.presentation()?.value(forKeyPath: "transform.translation.y") as? CGFloat) ?? 0
        let from = CGPoint(x: dot.position.x, y: dot.position.y + lift)
        let k = place.width / dot.bounds.width
        CATransaction.begin()
        CATransaction.setCompletionBlock {
            landed()
            // The page shows its own again on hearing that; this one goes a moment after, so that there is never none.
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { self.removeFromSuperview() }
        }
        dot.removeAnimation(forKey: "hop")
        // Up and down a little ahead of across, so it goes in a curve (src/lib/stop.ts).
        move("position.x", from: from.x, to: place.midX, 1)
        move("position.y", from: from.y, to: place.midY, 1.3)
        move("transform.scale", from: 1, to: k, 1.15)
        if let colour {
            let turn = CABasicAnimation(keyPath: "fillColor")
            turn.fromValue = dot.fillColor
            turn.duration = 0.3
            dot.add(turn, forKey: "fillColor")
            dot.fillColor = colour.cgColor
        }
        bare {
            dot.position = CGPoint(x: place.midX, y: place.midY)
            dot.transform = CATransform3DMakeScale(k, k, 1)
        }
        CATransaction.commit()
    }

    private func move(_ what: String, from: CGFloat, to: CGFloat, _ ahead: Double) {
        let w = Self.spring * ahead
        let a = CASpringAnimation(keyPath: what)
        a.mass = 1
        a.stiffness = w * w
        a.damping = 2 * w // no bounce
        a.fromValue = from
        a.toValue = to
        a.duration = 0.7
        dot.add(a, forKey: what)
    }
}
