import Vision; import Foundation
// prints each person's joints: file | x,y,name ... (top-left origin, 0..1)
for p in CommandLine.arguments.dropFirst() { autoreleasepool {
  let u = URL(fileURLWithPath: p); let r = VNDetectHumanBodyPoseRequest(); try? VNImageRequestHandler(url: u).perform([r])
  var out: [String] = []
  for o in r.results ?? [] { if let q = try? o.recognizedPoints(.all) { out.append(q.filter { $0.value.confidence > 0.25 }.map { String(format: "%.3f,%.3f,%@", $0.value.location.x, 1 - $0.value.location.y, $0.key.rawValue.rawValue) }.joined(separator: " ")) } }
  print(u.deletingPathExtension().lastPathComponent + "|" + out.joined(separator: "|"))
} }
