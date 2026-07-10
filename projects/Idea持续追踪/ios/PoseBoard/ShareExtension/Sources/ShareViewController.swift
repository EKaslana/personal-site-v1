import PoseBoardCore
import UIKit
import UniformTypeIdentifiers

final class ShareViewController: UIViewController {
    private let inboxStore = SharedInboxStore()

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        importFirstImage()
    }

    private func importFirstImage() {
        guard
            let item = extensionContext?.inputItems.first as? NSExtensionItem,
            let provider = item.attachments?.first(where: { $0.hasItemConformingToTypeIdentifier(UTType.image.identifier) })
        else {
            completeWithErrorMessage()
            return
        }

        provider.loadItem(forTypeIdentifier: UTType.image.identifier, options: nil) { [weak self] item, error in
            guard let self else { return }
            if let error {
                self.completeWithErrorMessage(error.localizedDescription)
                return
            }

            do {
                let payload = try self.extractImageData(from: item)
                _ = try self.inboxStore.savePendingImport(
                    imageData: payload.data,
                    preferredExtension: payload.fileExtension,
                    originalFileName: payload.originalName,
                    sourceType: .share
                )

                DispatchQueue.main.async {
                    self.openHostApp()
                    self.extensionContext?.completeRequest(returningItems: nil)
                }
            } catch {
                self.completeWithErrorMessage(error.localizedDescription)
            }
        }
    }

    private func extractImageData(from item: NSSecureCoding?) throws -> (data: Data, fileExtension: String, originalName: String) {
        if let url = item as? URL {
            let data = try Data(contentsOf: url)
            return (data, url.pathExtension.isEmpty ? "jpg" : url.pathExtension, url.lastPathComponent)
        }

        if let image = item as? UIImage, let data = image.jpegData(compressionQuality: 0.95) {
            return (data, "jpg", "shared-image.jpg")
        }

        throw NSError(domain: "PoseBoardShareExtension", code: -1, userInfo: [
            NSLocalizedDescriptionKey: "Unable to read image from the shared item."
        ])
    }

    private func openHostApp() {
        guard let url = URL(string: "\(PoseBoardConfiguration.urlScheme)://import") else { return }
        var responder: UIResponder? = self
        while let current = responder {
            if current.responds(to: Selector(("openURL:"))) {
                current.perform(Selector(("openURL:")), with: url)
                break
            }
            responder = current.next
        }
    }

    private func completeWithErrorMessage(_ message: String = "未找到可导入的图片") {
        let alert = UIAlertController(title: "导入失败", message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "关闭", style: .default) { _ in
            self.extensionContext?.cancelRequest(withError: NSError(domain: "PoseBoardShareExtension", code: -2))
        })
        DispatchQueue.main.async {
            self.present(alert, animated: true)
        }
    }
}
