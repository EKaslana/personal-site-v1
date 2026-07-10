import Foundation
import PoseBoardCore
import PoseBoardEngine

func assert(_ condition: @autoclosure () -> Bool, _ message: String) {
    if !condition() {
        fputs("Verification failed: \(message)\n", stderr)
        Foundation.exit(1)
    }
}

let engine = RecommendationEngine()
let profile = UserProfile(
    preferredStyles: [.korean],
    frequentScenes: [.cafe],
    outfitKeywords: ["衬衫", "浅色"],
    posePreferences: [.side]
)

let saved = Template(
    sourceType: .share,
    title: "我的咖啡店韩系模板",
    imageLocalPath: "saved/a.jpg",
    thumbnailPath: "saved/thumb-a.jpg",
    styleTags: [.korean],
    sceneTags: [.cafe],
    outfitTags: [.shirt, .light],
    poseTags: [.side],
    moodTags: [],
    favoriteReasonTags: [.natural],
    poseKeypoints: nil,
    isFavorite: true
)

let ranked = engine.rank(
    savedTemplates: [saved],
    curatedTemplates: CuratedTemplates.samples,
    profile: profile,
    input: RecommendationInput(scene: .cafe, targetStyle: .korean, outfitText: "浅色衬衫")
)
assert(ranked.first?.template.id == saved.id, "Saved template should rank first")

let scoringEngine = PoseScoringEngine()
let reference = PoseKeypoints(points: [
    .init(name: "leftShoulder", x: 0.3, y: 0.3),
    .init(name: "rightShoulder", x: 0.7, y: 0.3),
    .init(name: "leftElbow", x: 0.25, y: 0.5),
    .init(name: "rightElbow", x: 0.74, y: 0.52),
    .init(name: "leftWrist", x: 0.2, y: 0.7),
    .init(name: "rightWrist", x: 0.8, y: 0.68),
    .init(name: "nose", x: 0.5, y: 0.18),
    .init(name: "leftEye", x: 0.46, y: 0.16),
    .init(name: "rightEye", x: 0.54, y: 0.16)
])

let live = PoseKeypoints(points: [
    .init(name: "leftShoulder", x: 0.31, y: 0.3),
    .init(name: "rightShoulder", x: 0.69, y: 0.3),
    .init(name: "leftElbow", x: 0.27, y: 0.5),
    .init(name: "rightElbow", x: 0.72, y: 0.51),
    .init(name: "leftWrist", x: 0.21, y: 0.69),
    .init(name: "rightWrist", x: 0.79, y: 0.67),
    .init(name: "nose", x: 0.5, y: 0.19),
    .init(name: "leftEye", x: 0.46, y: 0.17),
    .init(name: "rightEye", x: 0.54, y: 0.17)
])

let score = scoringEngine.score(reference: reference, live: live)
assert(score.score > 80, "Matching pose should score high")

print("PoseBoard verification passed")
