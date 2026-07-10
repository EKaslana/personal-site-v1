import PoseBoardCore
import SwiftUI

struct ProfileView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    let profile: UserProfile

    var body: some View {
        NavigationStack {
            List {
                Section("偏好风格") {
                    Text(profile.preferredStyles.map(\.rawValue).joined(separator: " · "))
                }
                Section("常拍场景") {
                    Text(profile.frequentScenes.map(\.rawValue).joined(separator: " · "))
                }
                Section("常穿搭关键词") {
                    Text(profile.outfitKeywords.joined(separator: " · "))
                }
                Section("常用姿势") {
                    Text(profile.posePreferences.map(\.rawValue).joined(separator: " · "))
                }
                Section("数据概览") {
                    LabeledContent("模板数量", value: "\(model.templates.count)")
                    LabeledContent("待处理导入", value: "\(model.pendingImports.count)")
                }
            }
            .navigationTitle("我的")
        }
    }
}
