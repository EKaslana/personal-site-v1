import Foundation
import PoseBoardCore

public struct PoseScoreResult: Equatable {
    public var score: Int
    public var hints: [String]

    public init(score: Int, hints: [String]) {
        self.score = score
        self.hints = hints
    }
}

public struct PoseScoringEngine {
    public init() {}

    public func score(reference: PoseKeypoints?, live: PoseKeypoints?) -> PoseScoreResult {
        guard let reference, let live else {
            return PoseScoreResult(score: 0, hints: ["未检测到完整姿势"])
        }

        let shoulderDelta = axisDelta(reference: reference, live: live, left: "leftShoulder", right: "rightShoulder")
        let armDelta = averagedPointDelta(reference: reference, live: live, names: [
            "leftElbow", "rightElbow", "leftWrist", "rightWrist"
        ])
        let headDelta = averagedPointDelta(reference: reference, live: live, names: [
            "nose", "leftEye", "rightEye"
        ])

        let normalized = max(0, 100 - Int((shoulderDelta * 40) + (armDelta * 35) + (headDelta * 25)))

        var hints: [String] = []
        if shoulderDelta > 0.18 {
            hints.append("身体再左一点")
        }
        if headDelta > 0.12 {
            hints.append("头部略抬，视线更接近参考")
        }
        if armDelta > 0.15 {
            hints.append("手臂位置还可以再贴近模板")
        }
        if hints.isEmpty {
            hints.append("姿势接近模板，保持住")
        }

        return PoseScoreResult(score: normalized, hints: hints)
    }

    private func averagedPointDelta(reference: PoseKeypoints, live: PoseKeypoints, names: [String]) -> Double {
        let deltas = names.compactMap { name -> Double? in
            guard let ref = reference.point(named: name), let current = live.point(named: name) else {
                return nil
            }
            return hypot(ref.x - current.x, ref.y - current.y)
        }
        guard !deltas.isEmpty else { return 1.0 }
        return deltas.reduce(0, +) / Double(deltas.count)
    }

    private func axisDelta(reference: PoseKeypoints, live: PoseKeypoints, left: String, right: String) -> Double {
        guard
            let refLeft = reference.point(named: left),
            let refRight = reference.point(named: right),
            let liveLeft = live.point(named: left),
            let liveRight = live.point(named: right)
        else {
            return 1.0
        }

        let refMidX = (refLeft.x + refRight.x) / 2
        let liveMidX = (liveLeft.x + liveRight.x) / 2
        return abs(refMidX - liveMidX)
    }
}
