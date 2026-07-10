import XCTest
@testable import PoseBoardCore
@testable import PoseBoardEngine

final class RecommendationEngineTests: XCTestCase {
    func testSavedTemplateRanksAboveCuratedWhenStyleSceneAndOutfitMatch() {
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

        let results = engine.rank(
            savedTemplates: [saved],
            curatedTemplates: CuratedTemplates.samples,
            profile: profile,
            input: RecommendationInput(scene: .cafe, targetStyle: .korean, outfitText: "浅色衬衫")
        )

        XCTAssertEqual(results.first?.template.id, saved.id)
        XCTAssertTrue(results.first?.reason.contains("来自你的已存模板") == true)
    }

    func testCuratedTemplateCanFillWhenNoSavedTemplatesExist() {
        let engine = RecommendationEngine()
        let profile = UserProfile(
            preferredStyles: [.minimal],
            frequentScenes: [.mirror],
            outfitKeywords: [],
            posePreferences: [.standing]
        )

        let results = engine.rank(
            savedTemplates: [],
            curatedTemplates: CuratedTemplates.samples,
            profile: profile,
            input: RecommendationInput(scene: .mirror, targetStyle: .minimal, outfitText: "正式衬衫")
        )

        XCTAssertFalse(results.isEmpty)
        XCTAssertEqual(results.first?.template.sourceType, .curated)
        XCTAssertTrue(results.first?.reason.contains("补充灵感") == true)
    }
}
