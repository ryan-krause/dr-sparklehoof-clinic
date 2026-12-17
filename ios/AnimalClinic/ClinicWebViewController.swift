import UIKit
import WebKit

final class ClinicWebViewController: UIViewController, WKNavigationDelegate, UIScrollViewDelegate {
    private var webView: WKWebView!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { [.landscapeLeft, .landscapeRight] }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 223/255, green: 246/255, blue: 255/255, alpha: 1.0)

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = view.backgroundColor

        // Disable scrolling, bounce, and pinch-zoom for a native iPad game feel
        let scroll = webView.scrollView
        scroll.isScrollEnabled = false
        scroll.bounces = false
        scroll.bouncesZoom = false
        scroll.contentInsetAdjustmentBehavior = .never
        scroll.delegate = self

        view.addSubview(webView)
        loadClinicGame()
    }

    private func loadClinicGame() {
        guard let webDir = Bundle.main.url(forResource: "web", withExtension: nil) else {
            return
        }
        let indexURL = webDir.appendingPathComponent("index.html")
        webView.loadFileURL(indexURL, allowingReadAccessTo: webDir)
    }

    // Prevent pinch-to-zoom on iPad Pro touchscreen
    func viewForZooming(in scrollView: UIScrollView) -> UIView? {
        return nil
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loadClinicGame()
    }
}
