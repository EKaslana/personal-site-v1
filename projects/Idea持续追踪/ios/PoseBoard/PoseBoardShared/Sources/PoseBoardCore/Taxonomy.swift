import Foundation

public enum StyleTag: String, CaseIterable, Codable, Identifiable {
    case korean = "韩系"
    case sweetCool = "甜酷"
    case relaxed = "松弛感"
    case commute = "通勤"
    case minimal = "极简"
    case moody = "氛围感"
    case travel = "旅行感"

    public var id: String { rawValue }
}

public enum SceneTag: String, CaseIterable, Codable, Identifiable {
    case cafe = "咖啡店"
    case street = "街拍"
    case mirror = "室内镜前"
    case travel = "旅行"
    case graduation = "毕业照"
    case couple = "情侣"
    case friends = "闺蜜"

    public var id: String { rawValue }
}

public enum OutfitTag: String, CaseIterable, Codable, Identifiable {
    case shirt = "衬衫"
    case skirt = "裙装"
    case pants = "裤装"
    case light = "浅色系"
    case dark = "深色系"
    case casual = "休闲"
    case formal = "正式"

    public var id: String { rawValue }
}

public enum PoseTag: String, CaseIterable, Codable, Identifiable {
    case standing = "站姿"
    case side = "侧身"
    case lookingBack = "回头"
    case sitting = "坐姿"
    case walking = "走动"
    case holding = "扶物"

    public var id: String { rawValue }
}

public enum FavoriteReasonTag: String, CaseIterable, Codable, Identifiable {
    case taller = "显高"
    case slimmer = "显瘦"
    case smallerFace = "脸小"
    case natural = "自然"
    case atmospheric = "有氛围"

    public var id: String { rawValue }
}

public enum TemplateSourceType: String, Codable, CaseIterable {
    case share
    case screenshot
    case album
    case curated
}
