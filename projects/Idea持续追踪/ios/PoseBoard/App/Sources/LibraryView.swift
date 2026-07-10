import PoseBoardCore
import SwiftUI

struct LibraryView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    @State private var selectedStyle: StyleTag?

    private var filteredTemplates: [Template] {
        guard let selectedStyle else { return model.templates }
        return model.templates.filter { $0.styleTags.contains(selectedStyle) }
    }

    var body: some View {
        NavigationStack {
            List {
                Section("风格筛选") {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack {
                            FilterPill(title: "全部", isActive: selectedStyle == nil) {
                                selectedStyle = nil
                            }
                            ForEach(StyleTag.allCases) { tag in
                                FilterPill(title: tag.rawValue, isActive: selectedStyle == tag) {
                                    selectedStyle = tag
                                }
                            }
                        }
                    }
                }

                Section("我的模板") {
                    if filteredTemplates.isEmpty {
                        Text("还没有符合条件的模板")
                            .foregroundStyle(.secondary)
                    } else {
                        ForEach(filteredTemplates) { template in
                            VStack(alignment: .leading, spacing: 8) {
                                TemplateRow(template: template, subtitle: template.sceneTags.map(\.rawValue).joined(separator: " · "))
                                Button(template.isFavorite ? "取消收藏" : "收藏") {
                                    model.toggleFavorite(template: template)
                                }
                                .buttonStyle(.borderless)
                            }
                        }
                    }
                }
            }
            .navigationTitle("模板库")
        }
    }
}
