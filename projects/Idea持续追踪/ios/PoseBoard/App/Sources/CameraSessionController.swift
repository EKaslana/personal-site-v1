import AVFoundation
import PoseBoardCore
import PoseBoardEngine
import UIKit
import Vision

final class CameraSessionController: NSObject, ObservableObject {
    let session = AVCaptureSession()
    @Published var latestScore = PoseScoreResult(score: 0, hints: ["准备开始对齐模板"])
    @Published var templateImage: UIImage?

    private let videoOutput = AVCaptureVideoDataOutput()
    private let photoOutput = AVCapturePhotoOutput()
    private let queue = DispatchQueue(label: "poseboard.camera.queue")
    private let poseDetector = PoseVisionService()
    private let scoringEngine = PoseScoringEngine()
    private var referenceKeypoints: PoseKeypoints?

    func start(template: Template) {
        configureSessionIfNeeded()
        templateImage = UIImage(contentsOfFile: resolveTemplatePath(template.imageLocalPath).path)
        referenceKeypoints = template.poseKeypoints
        queue.async { [session] in
            if !session.isRunning {
                session.startRunning()
            }
        }
    }

    func stop() {
        queue.async { [session] in
            if session.isRunning {
                session.stopRunning()
            }
        }
    }

    func capturePhoto() {
        let settings = AVCapturePhotoSettings()
        photoOutput.capturePhoto(with: settings, delegate: self)
    }

    private func configureSessionIfNeeded() {
        guard session.inputs.isEmpty else { return }
        session.beginConfiguration()
        session.sessionPreset = .photo

        guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let input = try? AVCaptureDeviceInput(device: device),
              session.canAddInput(input)
        else {
            session.commitConfiguration()
            return
        }

        session.addInput(input)

        if session.canAddOutput(videoOutput) {
            videoOutput.setSampleBufferDelegate(self, queue: queue)
            session.addOutput(videoOutput)
        }

        if session.canAddOutput(photoOutput) {
            session.addOutput(photoOutput)
        }

        session.commitConfiguration()
    }

    private func resolveTemplatePath(_ relativePath: String) -> URL {
        let inboxStore = SharedInboxStore()
        let base = (try? inboxStore.imageDirectory()) ?? FileManager.default.temporaryDirectory
        return base.appendingPathComponent(relativePath)
    }
}

extension CameraSessionController: AVCaptureVideoDataOutputSampleBufferDelegate {
    func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer, from connection: AVCaptureConnection) {
        guard let liveKeypoints = poseDetector.detectPose(in: sampleBuffer) else { return }
        let result = scoringEngine.score(reference: referenceKeypoints, live: liveKeypoints)
        DispatchQueue.main.async {
            self.latestScore = result
        }
    }
}

extension CameraSessionController: AVCapturePhotoCaptureDelegate {
    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: Error?) {
        if let error {
            DispatchQueue.main.async {
                self.latestScore = PoseScoreResult(score: self.latestScore.score, hints: [error.localizedDescription])
            }
            return
        }
        DispatchQueue.main.async {
            self.latestScore = PoseScoreResult(score: self.latestScore.score, hints: ["已拍摄一张照片，后续可扩展到相册保存"])
        }
    }
}
