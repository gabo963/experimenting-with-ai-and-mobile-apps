// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MoneyManager",
    platforms: [
        .iOS(.v17),
        .macOS(.v14)
    ],
    products: [
        .library(
            name: "MoneyManager",
            targets: ["MoneyManager"]
        )
    ],
    targets: [
        .target(
            name: "MoneyManager",
            path: "MoneyManager",
            exclude: ["Assets.xcassets"]
        )
    ]
)
