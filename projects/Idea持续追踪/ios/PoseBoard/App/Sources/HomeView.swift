import PhotosUI
import SwiftUI

struct HomeView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    @State private var pickerItem: PhotosPickerItem?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    heroCard
                    quickActions
                    recentTemplates
                }
                .padding()
            }
            .navigationTitle("今天想拍什么风格？")
            .task(id: pickerItem) {
                await model.importPhotoPickerItem(pickerItem)
            }
        }
    }

    private var heroCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("把小红书灵感存下来，下次拍照直接照着拍。")
                .font(.title2.bold())
            Text("优先推荐你的已存模板，再补充精选参考。")
                .foregroundStyle(.secondary)
            NavigationLink("开始拍前推荐") {
                RecommendationPlannerView()
            }
            .buttonStyle(.borderedProminent)
        }
        .padding()
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 24))
    }

    private var quickActions: some View {
        HStack(spacing: 12) {
            PhotosPicker(selection: $pickerItem, matching: .images) {
                Label("从相册导入", systemImage: "photo.on.rectangle")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)

            NavigationLink {
                PendingImportsView()
            } label: {
                Label("查看待处理", systemImage: "tray.full")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)
        }
    }

    private var recentTemplates: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("最近模板")
                .font(.headline)

            if model.templates.isEmpty {
                EmptyStateView(
                    title: "还没有模板",
                    systemImage: "square.stack",
                    message: "先从小红书分享或从相册导入一张喜欢的人像图。"
                )
            } else {
                ForEach(model.templates.prefix(3)) { template in
                    TemplateRow(template: template, subtitle: template.styleTags.map(\.rawValue).joined(separator: " · "))
                }
            }
        }
    }
}
