import PoseBoardCore
import SwiftUI

struct TagConfirmationView: View {
    @EnvironmentObject private var model: PoseBoardAppModel

    var body: some View {
        NavigationStack {
            if let draft = model.selectedDraft {
                Form {
                    Section("标题") {
                        TextField("模板标题", text: binding(\.title))
                    }

                    Section("风格") {
                        MultiSelectGrid(items: StyleTag.allCases, selected: bindingSet(\.styles))
                    }

                    Section("场景") {
                        MultiSelectGrid(items: SceneTag.allCases, selected: bindingSet(\.scenes))
                    }

                    Section("穿搭") {
                        MultiSelectGrid(items: OutfitTag.allCases, selected: bindingSet(\.outfits))
                    }

                    Section("姿势") {
                        MultiSelectGrid(items: PoseTag.allCases, selected: bindingSet(\.poses))
                    }

                    Section("喜欢原因") {
                        MultiSelectGrid(items: FavoriteReasonTag.allCases, selected: bindingSet(\.reasons))
                    }

                    if !draft.moods.isEmpty {
                        Section("氛围词") {
                            Text(draft.moods.joined(separator: ", "))
                        }
                    }
                }
                .navigationTitle("确认标签")
                .toolbar {
                    ToolbarItem(placement: .cancellationAction) {
                        Button("关闭") { model.dismissDraft() }
                    }
                    ToolbarItem(placement: .confirmationAction) {
                        Button("保存") { model.saveTemplateDraft() }
                    }
                }
            } else {
                ProgressView()
            }
        }
    }

    private func binding<T>(_ keyPath: WritableKeyPath<TemplateDraft, T>) -> Binding<T> {
        Binding(
            get: { model.selectedDraft![keyPath: keyPath] },
            set: { model.selectedDraft?[keyPath: keyPath] = $0 }
        )
    }

    private func bindingSet<T: Hashable>(_ keyPath: WritableKeyPath<TemplateDraft, [T]>) -> Binding<Set<T>> {
        Binding(
            get: { Set(model.selectedDraft![keyPath: keyPath]) },
            set: { model.selectedDraft?[keyPath: keyPath] = Array($0) }
        )
    }
}
