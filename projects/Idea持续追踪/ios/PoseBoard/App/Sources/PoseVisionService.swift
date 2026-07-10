import AVFoundation
import PoseBoardCore
import Vision

final class PoseVisionService {
    func detectPose(in sampleBuffer: CMSampleBuffer) -> PoseKeypoints? {
        guard let pixelBuffer = CMSampleBufferGetImageBuffer(sampleBuffer) else {
            return nil
        }

        let request = VNDetectHumanBodyPoseRequest()
        let handler = VNImageRequestHandler(cvPixelBuffer: pixelBuffer, orientation: .right, options: [:])
        do {
            try handler.perform([request])
            guard let observation = request.results?.first else { return nil }
            let points = try observation.recognizedPoints(.all)
            let mapped = points.compactMap { name, point -> PosePoint? in
                guard point.confidence > 0.2 else { return nil }
                return PosePoint(name: name.rawValue, x: Double(point.location.x), y: Double(point.location.y))
            }
            return PoseKeypoints(points: mapped)
        } catch {
            return nil
        }
    }
}
