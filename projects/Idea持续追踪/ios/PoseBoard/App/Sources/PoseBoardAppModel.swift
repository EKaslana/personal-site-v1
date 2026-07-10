import Foundation
import PhotosUI
import PoseBoardCore
import PoseBoardEngine
import SwiftUI

struct TemplateDraft: Identifiable {
    let id = UUID()
    let pendingRecord: PendingImportRecord
    let imageURL: URL
    var title: String
    var styles: [StyleTag]
    var scenes: [SceneTag]
    var outfits: [OutfitTag]
    var poses: [PoseTag]
    var reasons: [FavoriteReasonTag]
    var moods: [String]
}

@MainActor
final class PoseBoardAppModel: ObservableObject {
    @Published var profile: UserProfile?
    @Published var templates: [Template] = []
    @Published var pendingImports: [PendingImportRecord] = []
    @Published var selectedDraft: TemplateDraft?
    @Published var recommendations: [TemplateSuggestion] = []
    @Published var currentShootSession: ShootSession?
    @Published var errorMessage: String?
    @Published var isBootstrapped = false

    private let repository = PoseBoardRepository()
    private let inboxStore = SharedInboxStore()
    private let recommendationEngine = RecommendationEngine()
    private let tagSuggestionService = TagSuggestionService()

    func bootstrap() async {
        guard !isBootstrapped else { return }
        do {
            self.profile = try repository.loadProfile()
            self.templates = try repository.loadTemplates()
            self.pendingImports = try inboxStore.loadPendingImports()
            self.isBootstrapped = true
        } catch {
            self.errorMessage = error.localizedDescription
        }
    }

    func refreshPendingImports() {
        do {
            pendingImports = try inboxStore.loadPendingImports()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func saveProfile(_ profile: UserProfile) {
        do {
            try repository.saveProfile(profile)
            self.profile = profile
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func importPhotoPickerItem(_ item: PhotosPickerItem?) async {
        guard let item else { return }
        do {
            guard let data = try await item.loadTransferable(type: Data.self) else { return }
            _ = try inboxStore.savePendingImport(
                imageData: data,
                preferredExtension: "jpg",
                originalFileName: "photo-picker.jpg",
                sourceType: .album
            )
            refreshPendingImports()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func prepareDraft(for record: PendingImportRecord) {
        do {
            let imageURL = try inboxStore.pendingImageURL(for: record)
            let suggestion = tagSuggestionService.suggest(from: record.originalFileName, profile: profile)
            selectedDraft = TemplateDraft(
                pendingRecord: record,
                imageURL: imageURL,
                title: defaultTitle(for: record),
                styles: suggestion.styles.isEmpty ? profile?.preferredStyles ?? [.korean] : suggestion.styles,
                scenes: suggestion.scenes,
                outfits: suggestion.outfits,
                poses: suggestion.poses,
                reasons: suggestion.reasons,
                moods: suggestion.moods
            )
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func saveTemplateDraft() {
        guard let draft = selectedDraft else { return }

        do {
            let storedPaths = try inboxStore.copyPendingImageToLibrary(record: draft.pendingRecord)
            let template = Template(
                sourceType: draft.pendingRecord.sourceType,
                title: draft.title,
                imageLocalPath: storedPaths.imagePath,
                thumbnailPath: storedPaths.thumbnailPath,
                styleTags: draft.styles,
                sceneTags: draft.scenes,
                outfitTags: draft.outfits,
                poseTags: draft.poses,
                moodTags: draft.moods,
                favoriteReasonTags: draft.reasons,
                poseKeypoints: nil,
                isFavorite: false
            )

            templates.insert(template, at: 0)
            try repository.saveTemplates(templates)
            try inboxStore.consumePendingImport(draft.pendingRecord)
            selectedDraft = nil
            refreshPendingImports()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func dismissDraft() {
        selectedDraft = nil
    }

    func toggleFavorite(template: Template) {
        guard let index = templates.firstIndex(where: { $0.id == template.id }) else { return }
        templates[index].isFavorite.toggle()
        persistTemplates()
    }

    func markTemplateUsed(_ template: Template) {
        guard let index = templates.firstIndex(where: { $0.id == template.id }) else { return }
        templates[index].lastUsedAt = Date()
        persistTemplates()
    }

    func buildRecommendations(scene: SceneTag, style: StyleTag, outfitText: String) {
        let currentProfile = profile ?? UserProfile(
            preferredStyles: [.korean],
            frequentScenes: [.cafe],
            outfitKeywords: [],
            posePreferences: []
        )

        recommendations = recommendationEngine.rank(
            savedTemplates: templates,
            curatedTemplates: CuratedTemplates.samples,
            profile: currentProfile,
            input: RecommendationInput(scene: scene, targetStyle: style, outfitText: outfitText)
        )

        currentShootSession = ShootSession(
            selectedTemplateIDs: recommendations.prefix(3).map { $0.template.id },
            scene: scene,
            outfitInput: outfitText,
            targetStyle: style
        )
    }

    func handleIncomingURL(_ url: URL) {
        guard url.scheme == PoseBoardConfiguration.urlScheme else { return }
        refreshPendingImports()
    }

    private func persistTemplates() {
        do {
            try repository.saveTemplates(templates)
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    private func defaultTitle(for record: PendingImportRecord) -> String {
        let base = record.originalFileName
            .replacingOccurrences(of: ".jpg", with: "")
            .replacingOccurrences(of: ".png", with: "")
        return base.isEmpty ? "新的参考模板" : base
    }
}
