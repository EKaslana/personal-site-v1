import Foundation

public struct UserProfile: Codable, Equatable {
    public var preferredStyles: [StyleTag]
    public var frequentScenes: [SceneTag]
    public var outfitKeywords: [String]
    public var posePreferences: [PoseTag]
    public var updatedAt: Date

    public init(
        preferredStyles: [StyleTag],
        frequentScenes: [SceneTag],
        outfitKeywords: [String],
        posePreferences: [PoseTag],
        updatedAt: Date = .init()
    ) {
        self.preferredStyles = preferredStyles
        self.frequentScenes = frequentScenes
        self.outfitKeywords = outfitKeywords
        self.posePreferences = posePreferences
        self.updatedAt = updatedAt
    }
}

public struct PosePoint: Codable, Equatable {
    public var name: String
    public var x: Double
    public var y: Double

    public init(name: String, x: Double, y: Double) {
        self.name = name
        self.x = x
        self.y = y
    }
}

public struct PoseKeypoints: Codable, Equatable {
    public var points: [PosePoint]

    public init(points: [PosePoint]) {
        self.points = points
    }

    public func point(named name: String) -> PosePoint? {
        points.first(where: { $0.name == name })
    }
}

public struct Template: Codable, Equatable, Identifiable {
    public var id: UUID
    public var sourceType: TemplateSourceType
    public var title: String
    public var imageLocalPath: String
    public var thumbnailPath: String
    public var styleTags: [StyleTag]
    public var sceneTags: [SceneTag]
    public var outfitTags: [OutfitTag]
    public var poseTags: [PoseTag]
    public var moodTags: [String]
    public var favoriteReasonTags: [FavoriteReasonTag]
    public var poseKeypoints: PoseKeypoints?
    public var createdAt: Date
    public var lastUsedAt: Date?
    public var isFavorite: Bool

    public init(
        id: UUID = UUID(),
        sourceType: TemplateSourceType,
        title: String,
        imageLocalPath: String,
        thumbnailPath: String,
        styleTags: [StyleTag],
        sceneTags: [SceneTag],
        outfitTags: [OutfitTag],
        poseTags: [PoseTag],
        moodTags: [String],
        favoriteReasonTags: [FavoriteReasonTag],
        poseKeypoints: PoseKeypoints?,
        createdAt: Date = .init(),
        lastUsedAt: Date? = nil,
        isFavorite: Bool = false
    ) {
        self.id = id
        self.sourceType = sourceType
        self.title = title
        self.imageLocalPath = imageLocalPath
        self.thumbnailPath = thumbnailPath
        self.styleTags = styleTags
        self.sceneTags = sceneTags
        self.outfitTags = outfitTags
        self.poseTags = poseTags
        self.moodTags = moodTags
        self.favoriteReasonTags = favoriteReasonTags
        self.poseKeypoints = poseKeypoints
        self.createdAt = createdAt
        self.lastUsedAt = lastUsedAt
        self.isFavorite = isFavorite
    }
}

public struct ShootSession: Codable, Equatable, Identifiable {
    public var id: UUID
    public var selectedTemplateIDs: [UUID]
    public var scene: SceneTag
    public var outfitInput: String
    public var targetStyle: StyleTag
    public var createdAt: Date

    public init(
        id: UUID = UUID(),
        selectedTemplateIDs: [UUID],
        scene: SceneTag,
        outfitInput: String,
        targetStyle: StyleTag,
        createdAt: Date = .init()
    ) {
        self.id = id
        self.selectedTemplateIDs = selectedTemplateIDs
        self.scene = scene
        self.outfitInput = outfitInput
        self.targetStyle = targetStyle
        self.createdAt = createdAt
    }
}

public struct TemplateSuggestion: Equatable {
    public var template: Template
    public var score: Double
    public var reason: String

    public init(template: Template, score: Double, reason: String) {
        self.template = template
        self.score = score
        self.reason = reason
    }
}
