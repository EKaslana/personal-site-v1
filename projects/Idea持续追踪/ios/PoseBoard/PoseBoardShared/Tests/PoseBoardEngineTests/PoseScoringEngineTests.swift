import XCTest
@testable import PoseBoardCore
@testable import PoseBoardEngine

final class PoseScoringEngineTests: XCTestCase {
    func testNearlyMatchingPoseGetsHighScore() {
        let engine = PoseScoringEngine()
        let reference = PoseKeypoints(points: [
            .init(name: "leftShoulder", x: 0.3, y: 0.3),
            .init(name: "rightShoulder", x: 0.7, y: 0.3),
            .init(name: "leftElbow", x: 0.25, y: 0.5),
            .init(name: "rightElbow", x: 0.74, y: 0.52),
            .init(name: "leftWrist", x: 0.2, y: 0.7),
            .init(name: "rightWrist", x: 0.8, y: 0.68),
            .init(name: "nose", x: 0.5, y: 0.18),
            .init(name: "leftEye", x: 0.46, y: 0.16),
            .init(name: "rightEye", x: 0.54, y: 0.16)
        ])
        let live = PoseKeypoints(points: [
            .init(name: "leftShoulder", x: 0.31, y: 0.3),
            .init(name: "rightShoulder", x: 0.69, y: 0.3),
            .init(name: "leftElbow", x: 0.27, y: 0.5),
            .init(name: "rightElbow", x: 0.72, y: 0.51),
            .init(name: "leftWrist", x: 0.21, y: 0.69),
            .init(name: "rightWrist", x: 0.79, y: 0.67),
            .init(name: "nose", x: 0.5, y: 0.19),
            .init(name: "leftEye", x: 0.46, y: 0.17),
            .init(name: "rightEye", x: 0.54, y: 0.17)
        ])

        let result = engine.score(reference: reference, live: live)

        XCTAssertGreaterThan(result.score, 80)
        XCTAssertEqual(result.hints.first, "姿势接近模板，保持住")
    }

    func testDistantPoseGetsCorrectionHints() {
        let engine = PoseScoringEngine()
        let reference = PoseKeypoints(points: [
            .init(name: "leftShoulder", x: 0.3, y: 0.3),
            .init(name: "rightShoulder", x: 0.7, y: 0.3),
            .init(name: "leftElbow", x: 0.25, y: 0.5),
            .init(name: "rightElbow", x: 0.74, y: 0.52),
            .init(name: "leftWrist", x: 0.2, y: 0.7),
            .init(name: "rightWrist", x: 0.8, y: 0.68),
            .init(name: "nose", x: 0.5, y: 0.18),
            .init(name: "leftEye", x: 0.46, y: 0.16),
            .init(name: "rightEye", x: 0.54, y: 0.16)
        ])
        let live = PoseKeypoints(points: [
            .init(name: "leftShoulder", x: 0.1, y: 0.3),
            .init(name: "rightShoulder", x: 0.5, y: 0.3),
            .init(name: "leftElbow", x: 0.1, y: 0.64),
            .init(name: "rightElbow", x: 0.65, y: 0.62),
            .init(name: "leftWrist", x: 0.08, y: 0.86),
            .init(name: "rightWrist", x: 0.66, y: 0.82),
            .init(name: "nose", x: 0.42, y: 0.28),
            .init(name: "leftEye", x: 0.38, y: 0.27),
            .init(name: "rightEye", x: 0.46, y: 0.27)
        ])

        let result = engine.score(reference: reference, live: live)

        XCTAssertLessThan(result.score, 70)
        XCTAssertTrue(result.hints.contains("身体再左一点"))
    }
}
