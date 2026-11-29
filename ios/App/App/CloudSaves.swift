import Foundation
import Capacitor

// iCloud Documents icindeki saves/ klasoru. Xcode'da iCloud > iCloud Documents acik olmali,
// degilse status() available:false doner ve oyun sadece cihazdaki kayitlari kullanir.
@objc(CloudSavesPlugin)
public class CloudSavesPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CloudSavesPlugin"
    public let jsName = "CloudSaves"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "list", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "write", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remove", returnType: CAPPluginReturnPromise)
    ]

    private let queue = DispatchQueue(label: "cloudsaves")
    private var root: URL?
    private var looked = false

    private func folder() -> URL? {
        if !looked {
            looked = true
            if FileManager.default.ubiquityIdentityToken != nil,
               let c = FileManager.default.url(forUbiquityContainerIdentifier: nil) {
                let dir = c.appendingPathComponent("Documents", isDirectory: true).appendingPathComponent("saves", isDirectory: true)
                try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
                root = dir
            }
        }
        return root
    }

    private func cleanName(_ call: CAPPluginCall) -> String? {
        guard let n = call.getString("name"), !n.isEmpty, !n.contains("/"), !n.hasPrefix(".") else { return nil }
        return n
    }

    @objc func status(_ call: CAPPluginCall) {
        queue.async {
            call.resolve(["available": self.folder() != nil])
        }
    }

    @objc func list(_ call: CAPPluginCall) {
        queue.async {
            guard let dir = self.folder() else { call.resolve(["files": []]); return }
            let fm = FileManager.default
            let items = (try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: [.contentModificationDateKey], options: [])) ?? []
            var out: [[String: Any]] = []
            for url in items {
                let name = url.lastPathComponent
                if name.hasPrefix(".") && name.hasSuffix(".icloud") {
                    // henuz inmemis dosya: ".x.sav.icloud"
                    let real = String(name.dropFirst().dropLast(".icloud".count))
                    try? fm.startDownloadingUbiquitousItem(at: dir.appendingPathComponent(real))
                    out.append(["name": real, "local": false])
                    continue
                }
                let date = (try? url.resourceValues(forKeys: [.contentModificationDateKey]))?.contentModificationDate ?? Date(timeIntervalSince1970: 0)
                out.append(["name": name, "local": true, "mtime": date.timeIntervalSince1970 * 1000])
            }
            call.resolve(["files": out])
        }
    }

    @objc func read(_ call: CAPPluginCall) {
        guard let name = cleanName(call) else { call.reject("bad name"); return }
        queue.async {
            guard let dir = self.folder() else { call.reject("icloud off"); return }
            let url = dir.appendingPathComponent(name)
            var err: NSError?
            var text: String?
            NSFileCoordinator(filePresenter: nil).coordinate(readingItemAt: url, options: [], error: &err) { u in
                text = try? String(contentsOf: u, encoding: .utf8)
            }
            if let t = text {
                call.resolve(["data": t])
            } else {
                try? FileManager.default.startDownloadingUbiquitousItem(at: url)
                call.reject("not downloaded")
            }
        }
    }

    @objc func write(_ call: CAPPluginCall) {
        guard let name = cleanName(call), let data = call.getString("data") else { call.reject("bad args"); return }
        queue.async {
            guard let dir = self.folder() else { call.reject("icloud off"); return }
            let url = dir.appendingPathComponent(name)
            var err: NSError?
            var ok = false
            NSFileCoordinator(filePresenter: nil).coordinate(writingItemAt: url, options: .forReplacing, error: &err) { u in
                ok = (try? data.write(to: u, atomically: true, encoding: .utf8)) != nil
            }
            if ok { call.resolve() } else { call.reject(err?.localizedDescription ?? "write failed") }
        }
    }

    @objc func remove(_ call: CAPPluginCall) {
        guard let name = cleanName(call) else { call.reject("bad name"); return }
        queue.async {
            guard let dir = self.folder() else { call.resolve(); return }
            let url = dir.appendingPathComponent(name)
            var err: NSError?
            NSFileCoordinator(filePresenter: nil).coordinate(writingItemAt: url, options: .forDeleting, error: &err) { u in
                try? FileManager.default.removeItem(at: u)
            }
            call.resolve()
        }
    }
}

class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(CloudSavesPlugin())
    }
}
