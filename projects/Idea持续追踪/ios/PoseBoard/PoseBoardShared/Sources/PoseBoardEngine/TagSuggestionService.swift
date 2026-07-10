import Foundation
import PoseBoardCore

public struct TagSuggestion: Equatable {
    public var styles: [StyleTag]
    public var scenes: [SceneTag]
    public var outfits: [OutfitTag]
    public var poses: [PoseTag]
    public var reasons: [FavoriteReasonTag]
    public var moods: [String]

    public init(
        styles: [StyleTag],
        scenes: [SceneTag],
        outfits: [OutfitTag],
        poses: [PoseTag],
        reasons: [FavoriteReasonTag],
        moods: [String]
    ) {
        self.styles = styles
        self.scenes = scenes
        self.outfits = outfits
        self.poses = poses
        self.reasons = reasons
        self.moods = moods
    }
}

public struct TagSuggestionService {
    public init() {}

    public func suggest(from fileName: String, profile: UserProfile?) -> TagSuggestion {
        let normalized = fileName.lowercased()

        let styles = StyleTag.allCases.filter { tag in
            normalized.contains(keyword(for: tag))
        } + Array((profile?.preferredStyles ?? []).prefix(1))

        let scenes = SceneTag.allCases.filter { tag in
            normalized.contains(keyword(for: tag))
        }

        let outfits = OutfitTag.allCases.filter { tag in
            normalized.contains(keyword(for: tag))
        }

        let poses = PoseTag.allCases.filter { tag in
            normalized.contains(keyword(for: tag))
        }

        let reasons = FavoriteReasonTag.allCases.filter { tag in
            normalized.contains(keyword(for: tag))
        }

        let moodHints = ["soft", "clean", "editorial", "moody", "bright"]
            .filter { normalized.contains($0) }

        return TagSuggestion(
            styles: orderedUnique(styles),
            scenes: orderedUnique(scenes),
            outfits: orderedUnique(outfits),
            poses: orderedUnique(poses),
            reasons: orderedUnique(reasons),
            moods: moodHints
        )
    }

    private func keyword(for tag: StyleTag) -> String {
        switch tag {
        case .korean: return "韩"
        case .sweetCool: return "酷"
        case .relaxed: return "松弛"
        case .commute: return "通勤"
        case .minimal: return "极简"
        case .moody: return "氛围"
        case .travel: return "旅行"
        }
    }

    private func keyword(for tag: SceneTag) -> String {
        switch tag {
        case .cafe: return "咖啡"
        case .street: return "街"
        case .mirror: return "镜"
        case .travel: return "旅行"
        case .graduation: return "毕业"
        case .couple: return "情侣"
        case .friends: return "闺蜜"
        }
    }

    private func keyword(for tag: OutfitTag) -> String {
        switch tag {
        case .shirt: return "衬衫"
        case .skirt: return "裙"
        case .pants: return "裤"
        case .light: return "浅"
        case .dark: return "深"
        case .casual: return "休闲"
        case .formal: return "正式"
        }
    }

    private func keyword(for tag: PoseTag) -> String {
        switch tag {
        case .standing: return "站"
        case .side: return "侧"
        case .lookingBack: return "回头"
        case .sitting: return "坐"
        case .walking: return "走"
        case .holding: return "扶"
        }
    }

    private func keyword(for tag: FavoriteReasonTag) -> String {
        switch tag {
        case .taller: return "高"
        case .slimmer: return "瘦"
        case .smallerFace: return "脸小"
        case .natural: return "自然"
        case .atmospheric: return "氛围"
        }
    }

    private func orderedUnique<T: Hashable>(_ values: [T]) -> [T] {
        var seen = Set<T>()
        return values.filter { seen.insert($0).inserted }
    }
}
