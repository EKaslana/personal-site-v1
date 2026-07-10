# PoseBoard iOS

PoseBoard is an iPhone-first inspiration library and camera assist app for saving Xiaohongshu portrait references, ranking the best templates for a shoot, and guiding the user with overlay plus pose scoring.

## Structure

- `PoseBoardShared/`: Swift package for shared domain models, recommendation logic, tag suggestions, and pose scoring.
- `App/`: SwiftUI app sources for onboarding, library, recommendation, and camera assist.
- `ShareExtension/`: iOS share extension sources for sending images into the app.
- `project.yml`: XcodeGen spec for generating the Xcode project on a machine with full Xcode and XcodeGen installed.

## Local verification

The current machine only has Xcode Command Line Tools, not full Xcode, so the iOS targets cannot be compiled here.

What is verified locally:

```bash
rm -rf /tmp/poseboard_typecheck && mkdir -p /tmp/poseboard_typecheck
swiftc -parse-as-library -emit-module -module-name PoseBoardCore \
  ios/PoseBoard/PoseBoardShared/Sources/PoseBoardCore/*.swift \
  -emit-module-path /tmp/poseboard_typecheck/PoseBoardCore.swiftmodule
swiftc -parse-as-library -emit-module -module-name PoseBoardEngine \
  -I /tmp/poseboard_typecheck \
  ios/PoseBoard/PoseBoardShared/Sources/PoseBoardEngine/*.swift \
  -emit-module-path /tmp/poseboard_typecheck/PoseBoardEngine.swiftmodule
swiftc -typecheck -I /tmp/poseboard_typecheck \
  ios/PoseBoard/PoseBoardShared/Sources/PoseBoardVerification/main.swift
```

`swift package` and `swift test` are not usable on this machine because the active Command Line Tools installation cannot load `PackageDescription`.

## Generate the Xcode project later

On a machine with full Xcode and XcodeGen:

```bash
cd ios/PoseBoard
xcodegen generate
open PoseBoard.xcodeproj
```

## Required Apple setup

- Set an app team in Xcode
- Replace `group.com.poseboard.app` with a real App Group
- Add camera and photo library privacy strings
- Enable the share extension target
