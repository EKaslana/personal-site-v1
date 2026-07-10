import PhotosUI
import SwiftUI

struct PendingImportsView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    @State private var pickerItem: PhotosPickerItem?

    var body: some View {
        NavigationStack {
            List {
                Section("新导入") {
                    if model.pendingImports.isEmpty {
                        EmptyStateView(
                            title: "没有待处理内容",
                            systemImage: "square.and.arrow.down",
                            message: "从小红书使用系统分享，或从相册导入截图后，这里会出现待确认的模板。"
                        )
                    } else {
                        ForEach(model.pendingImports) { record in
                            Button {
                                model.prepareDraft(for: record)
                            } label: {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(record.originalFileName)
                                        .foregroundStyle(.primary)
                                    Text(record.sourceType.rawValue)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                            }
                        }
                    }
                }
            }
            .navigationTitle("待处理导入")
            .toolbar {
                PhotosPicker(selection: $pickerItem, matching: .images) {
                    Label("相册导入", systemImage: "photo")
                }
            }
            .task(id: pickerItem) {
                await model.importPhotoPickerItem(pickerItem)
            }
            .onAppear {
                model.refreshPendingImports()
            }
        }
    }
}
