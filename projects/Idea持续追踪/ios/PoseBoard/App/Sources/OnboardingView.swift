import PoseBoardCore
import SwiftUI

struct OnboardingView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    @State private var preferredStyles: Set<StyleTag> = [.korean]
    @State private var scenes: Set<SceneTag> = [.cafe]
    @State private var outfitKeywordsText = "衬衫, 浅色"
    @State private var poses: Set<PoseTag> = [.side]

    var body: some View {
        NavigationStack {
            Form {
                Section("喜欢的风格") {
                    MultiSelectGrid(items: StyleTag.allCases, selected: $preferredStyles)
                }

                Section("常拍场景") {
                    MultiSelectGrid(items: SceneTag.allCases, selected: $scenes)
                }

                Section("常穿搭关键词") {
                    TextField("例如：衬衫, 裙装, 通勤", text: $outfitKeywordsText, axis: .vertical)
                }

                Section("常用姿势") {
                    MultiSelectGrid(items: PoseTag.allCases, selected: $poses)
                }
            }
            .navigationTitle("建立你的风格画像")
            .safeAreaInset(edge: .bottom) {
                Button("完成建档") {
                    model.saveProfile(
                        UserProfile(
                            preferredStyles: Array(preferredStyles),
                            frequentScenes: Array(scenes),
                            outfitKeywords: outfitKeywordsText
                                .split(separator: ",")
                                .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
                                .filter { !$0.isEmpty },
                            posePreferences: Array(poses)
                        )
                    )
                }
                .buttonStyle(.borderedProminent)
                .padding()
            }
        }
    }
}
