// swift-tools-version: 5.7
import PackageDescription

let package = Package(
    name: "PoseBoardShared",
    platforms: [
        .iOS(.v16),
        .macOS(.v12)
    ],
    products: [
        .library(name: "PoseBoardCore", targets: ["PoseBoardCore"]),
        .library(name: "PoseBoardEngine", targets: ["PoseBoardEngine"]),
        .executable(name: "PoseBoardVerification", targets: ["PoseBoardVerification"])
    ],
    targets: [
        .target(
            name: "PoseBoardCore"
        ),
        .target(
            name: "PoseBoardEngine",
            dependencies: ["PoseBoardCore"]
        ),
        .executableTarget(
            name: "PoseBoardVerification",
            dependencies: ["PoseBoardEngine", "PoseBoardCore"]
        ),
        .testTarget(
            name: "PoseBoardEngineTests",
            dependencies: ["PoseBoardEngine", "PoseBoardCore"]
        )
    ]
)
