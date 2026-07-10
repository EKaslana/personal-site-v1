import PoseBoardCore
import SwiftUI

struct RootTabView: View {
    @EnvironmentObject private var model: PoseBoardAppModel

    var body: some View {
        Group {
            if let profile = model.profile {
                MainTabShell(profile: profile)
            } else {
                OnboardingView()
            }
        }
        .alert("操作失败", isPresented: Binding(
            get: { model.errorMessage != nil },
            set: { _ in model.errorMessage = nil }
        )) {
            Button("知道了", role: .cancel) {}
        } message: {
            Text(model.errorMessage ?? "")
        }
        .sheet(item: $model.selectedDraft) { _ in
            TagConfirmationView()
                .environmentObject(model)
        }
    }
}

private struct MainTabShell: View {
    let profile: UserProfile

    var body: some View {
        TabView {
            HomeView()
                .tabItem {
                    Label("首页", systemImage: "sparkles")
                }

            LibraryView()
                .tabItem {
                    Label("模板库", systemImage: "square.stack")
                }

            PendingImportsView()
                .tabItem {
                    Label("导入", systemImage: "square.and.arrow.down")
                }

            RecommendationPlannerView()
                .tabItem {
                    Label("拍前推荐", systemImage: "wand.and.stars")
                }

            ProfileView(profile: profile)
                .tabItem {
                    Label("我的", systemImage: "person.crop.circle")
                }
        }
    }
}
