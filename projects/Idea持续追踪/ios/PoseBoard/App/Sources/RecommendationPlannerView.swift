import PoseBoardCore
import SwiftUI

struct RecommendationPlannerView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    @State private var selectedScene: SceneTag = .cafe
    @State private var selectedStyle: StyleTag = .korean
    @State private var outfitInput = "浅色衬衫"

    var body: some View {
        NavigationStack {
            Form {
                Section("今天的拍摄场景") {
                    Picker("场景", selection: $selectedScene) {
                        ForEach(SceneTag.allCases) { scene in
                            Text(scene.rawValue).tag(scene)
                        }
                    }
                }

                Section("想要的风格") {
                    Picker("风格", selection: $selectedStyle) {
                        ForEach(StyleTag.allCases) { style in
                            Text(style.rawValue).tag(style)
                        }
                    }
                }

                Section("穿搭描述") {
                    TextField("例如：浅色衬衫，半身裙", text: $outfitInput, axis: .vertical)
                }

                Section {
                    Button("开始推荐") {
                        model.buildRecommendations(scene: selectedScene, style: selectedStyle, outfitText: outfitInput)
                    }
                    .buttonStyle(.borderedProminent)
                }

                if !model.recommendations.isEmpty {
                    Section("推荐结果") {
                        ForEach(model.recommendations.indices, id: \.self) { index in
                            let suggestion = model.recommendations[index]
                            NavigationLink {
                                CameraAssistView(template: suggestion.template)
                            } label: {
                                VStack(alignment: .leading, spacing: 6) {
                                    Text(suggestion.template.title)
                                    Text(suggestion.reason)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                            }
                        }
                    }
                }
            }
            .navigationTitle("拍前推荐")
        }
    }
}
