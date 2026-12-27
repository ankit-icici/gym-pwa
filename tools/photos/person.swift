import Vision; import CoreImage; import Foundation
// prints: file x0 y0 x1 y1 (person box, top-left origin, 0..1) and writes mask png
let ctx = CIContext()
for p in CommandLine.arguments.dropFirst(2) { autoreleasepool {
  let u = URL(fileURLWithPath: p); let h = VNImageRequestHandler(url: u)
  let s = VNGeneratePersonSegmentationRequest(); s.qualityLevel = .accurate; s.outputPixelFormat = kCVPixelFormatType_OneComponent8
  let r = VNDetectHumanRectanglesRequest(); r.upperBodyOnly = false
  try? h.perform([s, r])
  let n = u.deletingPathExtension().lastPathComponent
  if let m = s.results?.first { let c = CIImage(cvPixelBuffer: m.pixelBuffer); try? ctx.writePNGRepresentation(of: c, to: URL(fileURLWithPath: CommandLine.arguments[1] + "/" + n + ".png"), format: .L8, colorSpace: CGColorSpaceCreateDeviceGray()) }
  let b = (r.results ?? []).map { String(format: "%.3f,%.3f,%.3f,%.3f,%.2f", $0.boundingBox.minX, 1 - $0.boundingBox.maxY, $0.boundingBox.maxX, 1 - $0.boundingBox.minY, $0.confidence) }
  print(n, b.joined(separator: " "))
} }
