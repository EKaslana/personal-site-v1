import Foundation
import PoseBoardCore

final class PoseBoardRepository {
    private let inboxStore = SharedInboxStore()
    private let encoder: JSONEncoder
    private let decoder: JSONDecoder

    init() {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        encoder.dateEncodingStrategy = .iso8601
        self.encoder = encoder

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601
        self.decoder = decoder
    }

    func loadProfile() throws -> UserProfile? {
        let url = try metadataURL(for: PoseBoardConfiguration.profileFileName)
        guard FileManager.default.fileExists(atPath: url.path) else {
            return nil
        }
        let data = try Data(contentsOf: url)
        return try decoder.decode(UserProfile.self, from: data)
    }

    func saveProfile(_ profile: UserProfile) throws {
        let url = try metadataURL(for: PoseBoardConfiguration.profileFileName)
        try encoder.encode(profile).write(to: url, options: .atomic)
    }

    func loadTemplates() throws -> [Template] {
        let url = try metadataURL(for: PoseBoardConfiguration.metadataFileName)
        guard FileManager.default.fileExists(atPath: url.path) else {
            return []
        }
        let data = try Data(contentsOf: url)
        return try decoder.decode([Template].self, from: data)
    }

    func saveTemplates(_ templates: [Template]) throws {
        let url = try metadataURL(for: PoseBoardConfiguration.metadataFileName)
        try encoder.encode(templates).write(to: url, options: .atomic)
    }

    func absoluteImageURL(for relativePath: String) throws -> URL {
        try inboxStore.imageDirectory().appendingPathComponent(relativePath)
    }

    private func metadataURL(for fileName: String) throws -> URL {
        try inboxStore.appGroupURL().appendingPathComponent(fileName)
    }
}
