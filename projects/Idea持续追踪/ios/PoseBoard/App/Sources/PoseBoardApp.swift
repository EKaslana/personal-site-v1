import SwiftUI

@main
struct PoseBoardApp: App {
    @StateObject private var model = PoseBoardAppModel()

    var body: some Scene {
        WindowGroup {
            RootTabView()
                .environmentObject(model)
                .onOpenURL { url in
                    model.handleIncomingURL(url)
                }
                .task {
                    await model.bootstrap()
                }
        }
    }
}
