import Foundation
import PoseBoardCore

public struct RecommendationInput: Equatable {
    public var scene: SceneTag
    public var targetStyle: StyleTag
    public var outfitText: String

    public init(scene: SceneTag, targetStyle: StyleTag, outfitText: String) {
        self.scene = scene
        self.targetStyle = targetStyle
        self.outfitText = outfitText
    }
}

public struct RecommendationEngine {
    public init() {}

    public func rank(
        savedTemplates: [Template],
        curatedTemplates: [Template],
        profile: UserProfile,
        input: RecommendationInput
    ) -> [TemplateSuggestion] {
        let saved = savedTemplates.map { template in
            score(template: template, profile: profile, input: input, sourceBias: 200)
        }
        let curated = curatedTemplates.map { template in
            score(template: template, profile: profile, input: input, sourceBias: 0)
        }

        return (saved + curated)
            .sorted { lhs, rhs in
                if lhs.score == rhs.score {
                    return lhs.template.createdAt > rhs.template.createdAt
                }
                return lhs.score > rhs.score
            }
    }

    private func score(
        template: Template,
        profile: UserProfile,
        input: RecommendationInput,
        sourceBias: Double
    ) -> TemplateSuggestion {
        var score = sourceBias
        var reasons: [String] = []

        if template.styleTags.contains(input.targetStyle) {
            score += 60
            reasons.append("匹配目标风格")
        } else if overlaps(template.styleTags, profile.preferredStyles) {
            score += 24
            reasons.append("接近你的常用风格")
        }

        if template.sceneTags.contains(input.scene) {
            score += 40
            reasons.append("匹配当前场景")
        }

        let outfitBonus = outfitScore(for: template, input: input.outfitText)
        if outfitBonus > 0 {
            score += outfitBonus
            reasons.append("穿搭关键词相关")
        }

        if overlaps(template.poseTags, profile.posePreferences) {
            score += 12
            reasons.append("符合你的常拍姿势")
        }

        if template.isFavorite {
            score += 10
            reasons.append("你已收藏")
        }

        if let lastUsedAt = template.lastUsedAt {
            let recencyHours = Date().timeIntervalSince(lastUsedAt) / 3600
            if recencyHours < 72 {
                score += 6
                reasons.append("最近用过")
            }
        }

        let prefix = template.sourceType == .curated ? "补充灵感" : "来自你的已存模板"
        return TemplateSuggestion(
            template: template,
            score: score,
            reason: ([prefix] + reasons).joined(separator: " · ")
        )
    }

    private func outfitScore(for template: Template, input: String) -> Double {
        let normalized = input.lowercased()
        var score = 0.0

        let mappings: [(OutfitTag, [String])] = [
            (.shirt, ["shirt", "衬衫"]),
            (.skirt, ["skirt", "裙", "裙装"]),
            (.pants, ["pants", "裤", "裤装"]),
            (.light, ["white", "cream", "浅", "亮色"]),
            (.dark, ["black", "dark", "深", "暗色"]),
            (.casual, ["casual", "休闲", "牛仔"]),
            (.formal, ["formal", "西装", "通勤", "正装"])
        ]

        for (tag, keywords) in mappings where template.outfitTags.contains(tag) {
            if keywords.contains(where: { normalized.contains($0) }) {
                score += 18
            }
        }

        return score
    }

    private func overlaps<T: Equatable>(_ lhs: [T], _ rhs: [T]) -> Bool {
        lhs.contains(where: { rhs.contains($0) })
    }
}
