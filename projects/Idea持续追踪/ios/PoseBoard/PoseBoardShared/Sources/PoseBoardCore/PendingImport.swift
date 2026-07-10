import Foundation

public struct PendingImportRecord: Codable, Equatable, Identifiable {
    public var id: UUID
    public var fileName: String
    public var originalFileName: String
    public var sourceType: TemplateSourceType
    public var createdAt: Date

    public init(
        id: UUID = UUID(),
        fileName: String,
        originalFileName: String,
        sourceType: TemplateSourceType,
        createdAt: Date = .init()
    ) {
        self.id = id
        self.fileName = fileName
        self.originalFileName = originalFileName
        self.sourceType = sourceType
        self.createdAt = createdAt
    }
}
