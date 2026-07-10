import PoseBoardCore
import PoseBoardEngine
import SwiftUI

struct CameraAssistView: View {
    @EnvironmentObject private var model: PoseBoardAppModel
    @StateObject private var controller = CameraSessionController()
    let template: Template
    @State private var overlayOpacity: Double = 0.45
    @State private var overlayScale: CGFloat = 1.0
    @State private var overlayOffset: CGSize = .zero

    var body: some View {
        ZStack {
            CameraPreviewView(session: controller.session)
                .ignoresSafeArea()

            GeometryReader { geometry in
                if let image = controller.templateImage {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFit()
                        .frame(width: geometry.size.width * overlayScale)
                        .opacity(overlayOpacity)
                        .offset(overlayOffset)
                        .gesture(
                            DragGesture().onChanged { value in
                                overlayOffset = value.translation
                            }
                        )
                }
            }

            VStack {
                HStack {
                    scoreBadge
                    Spacer()
                    Button("拍照") {
                        controller.capturePhoto()
                    }
                    .buttonStyle(.borderedProminent)
                }
                .padding()

                Spacer()

                VStack(alignment: .leading, spacing: 8) {
                    ForEach(controller.latestScore.hints, id: \.self) { hint in
                        Text(hint)
                            .font(.subheadline)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(.ultraThinMaterial, in: Capsule())
                    }

                    HStack {
                        Text("透明度")
                        Slider(value: $overlayOpacity, in: 0.1...0.9)
                    }
                    HStack {
                        Text("缩放")
                        Slider(value: $overlayScale, in: 0.6...1.4)
                    }
                }
                .padding()
                .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 24))
                .padding()
            }
        }
        .navigationTitle(template.title)
        .navigationBarTitleDisplayMode(.inline)
        .task {
            controller.start(template: template)
            model.markTemplateUsed(template)
        }
        .onDisappear {
            controller.stop()
        }
    }

    private var scoreBadge: some View {
        VStack(alignment: .leading) {
            Text("姿势分数")
                .font(.caption)
                .foregroundStyle(.secondary)
            Text("\(controller.latestScore.score)")
                .font(.title.bold())
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(.thinMaterial, in: Capsule())
    }
}
