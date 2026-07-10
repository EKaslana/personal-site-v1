import Foundation

public enum CuratedTemplates {
    public static let samples: [Template] = [
        Template(
            sourceType: .curated,
            title: "咖啡店韩系侧身回头",
            imageLocalPath: "curated/cafe-korean-side.jpg",
            thumbnailPath: "curated/thumb-cafe-korean-side.jpg",
            styleTags: [.korean, .moody],
            sceneTags: [.cafe],
            outfitTags: [.shirt, .light],
            poseTags: [.side, .lookingBack, .holding],
            moodTags: ["clean", "soft light"],
            favoriteReasonTags: [.natural, .smallerFace],
            poseKeypoints: nil,
            isFavorite: false
        ),
        Template(
            sourceType: .curated,
            title: "街拍松弛感走动全身",
            imageLocalPath: "curated/street-relaxed-walk.jpg",
            thumbnailPath: "curated/thumb-street-relaxed-walk.jpg",
            styleTags: [.relaxed, .travel],
            sceneTags: [.street, .travel],
            outfitTags: [.pants, .casual, .dark],
            poseTags: [.walking],
            moodTags: ["movement", "editorial"],
            favoriteReasonTags: [.taller, .atmospheric],
            poseKeypoints: nil,
            isFavorite: false
        ),
        Template(
            sourceType: .curated,
            title: "镜前通勤极简站姿",
            imageLocalPath: "curated/mirror-commute-stand.jpg",
            thumbnailPath: "curated/thumb-mirror-commute-stand.jpg",
            styleTags: [.commute, .minimal],
            sceneTags: [.mirror],
            outfitTags: [.shirt, .formal, .light],
            poseTags: [.standing],
            moodTags: ["mirror", "clean"],
            favoriteReasonTags: [.slimmer, .natural],
            poseKeypoints: nil,
            isFavorite: false
        )
    ]
}
