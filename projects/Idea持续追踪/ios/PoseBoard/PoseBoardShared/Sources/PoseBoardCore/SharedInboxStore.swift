import Foundation

public final class SharedInboxStore {
    private let fileManager: FileManager

    public init(fileManager: FileManager = .default) {
        self.fileManager = fileManager
    }

    public func appGroupURL() throws -> URL {
        guard let url = fileManager.containerURL(
            forSecurityApplicationGroupIdentifier: PoseBoardConfiguration.appGroupID
        ) else {
            throw SharedInboxError.missingAppGroup
        }
        return url
    }

    public func pendingImportDirectory() throws -> URL {
        let url = try appGroupURL().appendingPathComponent(PoseBoardConfiguration.pendingImportFolder, isDirectory: true)
        try ensureDirectory(url)
        return url
    }

    public func imageDirectory() throws -> URL {
        let url = try appGroupURL().appendingPathComponent(PoseBoardConfiguration.imageFolder, isDirectory: true)
        try ensureDirectory(url)
        return url
    }

    public func savePendingImport(
        imageData: Data,
        preferredExtension: String,
        originalFileName: String,
        sourceType: TemplateSourceType
    ) throws -> PendingImportRecord {
        let id = UUID().uuidString
        let fileExtension = preferredExtension.isEmpty ? "jpg" : preferredExtension
        let imageFileName = "\(id).\(fileExtension)"
        let record = PendingImportRecord(
            fileName: imageFileName,
            originalFileName: originalFileName,
            sourceType: sourceType
        )

        let baseURL = try pendingImportDirectory()
        try imageData.write(to: baseURL.appendingPathComponent(imageFileName), options: .atomic)

        let metadataURL = baseURL.appendingPathComponent("\(id).json")
        let payload = try JSONEncoder().encode(record)
        try payload.write(to: metadataURL, options: .atomic)
        return record
    }

    public func loadPendingImports() throws -> [PendingImportRecord] {
        let baseURL = try pendingImportDirectory()
        let urls = try fileManager.contentsOfDirectory(at: baseURL, includingPropertiesForKeys: nil)
            .filter { $0.pathExtension == "json" }

        return try urls.map { url in
            let data = try Data(contentsOf: url)
            return try JSONDecoder().decode(PendingImportRecord.self, from: data)
        }
        .sorted(by: { $0.createdAt > $1.createdAt })
    }

    public func pendingImageURL(for record: PendingImportRecord) throws -> URL {
        try pendingImportDirectory().appendingPathComponent(record.fileName)
    }

    public func consumePendingImport(_ record: PendingImportRecord) throws {
        let baseURL = try pendingImportDirectory()
        let id = URL(fileURLWithPath: record.fileName).deletingPathExtension().lastPathComponent
        let metadataURL = baseURL.appendingPathComponent("\(id).json")
        let imageURL = baseURL.appendingPathComponent(record.fileName)

        if fileManager.fileExists(atPath: metadataURL.path) {
            try fileManager.removeItem(at: metadataURL)
        }
        if fileManager.fileExists(atPath: imageURL.path) {
            try fileManager.removeItem(at: imageURL)
        }
    }

    public func copyPendingImageToLibrary(record: PendingImportRecord) throws -> (imagePath: String, thumbnailPath: String) {
        let imageURL = try pendingImageURL(for: record)
        let destinationDir = try imageDirectory()
        let destinationURL = destinationDir.appendingPathComponent(record.fileName)
        if fileManager.fileExists(atPath: destinationURL.path) {
            try fileManager.removeItem(at: destinationURL)
        }
        try fileManager.copyItem(at: imageURL, to: destinationURL)
        return (imagePath: destinationURL.lastPathComponent, thumbnailPath: destinationURL.lastPathComponent)
    }

    private func ensureDirectory(_ url: URL) throws {
        var isDirectory: ObjCBool = false
        if fileManager.fileExists(atPath: url.path, isDirectory: &isDirectory) {
            return
        }
        try fileManager.createDirectory(at: url, withIntermediateDirectories: true, attributes: nil)
    }
}

public enum SharedInboxError: Error, LocalizedError {
    case missingAppGroup

    public var errorDescription: String? {
        switch self {
        case .missingAppGroup:
            return "App Group container is not available."
        }
    }
}
