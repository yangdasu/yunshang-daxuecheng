import Foundation
import AVFoundation

let source=URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let video=AVURLAsset(url:source.appendingPathComponent("build/reel-silent.mp4"))
let music=AVURLAsset(url:source.appendingPathComponent("build/reel.wav"))
let output=source.appendingPathComponent("build/mix.mp4")
let mix=AVMutableComposition()
guard let v=video.tracks(withMediaType:.video).first,
      let a=music.tracks(withMediaType:.audio).first else{fatalError("Missing input")}
let total=video.duration
let segment=CMTimeRange(start:.zero,duration:total)
try mix.addMutableTrack(withMediaType:.video,preferredTrackID:kCMPersistentTrackID_Invalid)!.insertTimeRange(segment, of:v,at:.zero)
try mix.addMutableTrack(withMediaType:.audio,preferredTrackID:kCMPersistentTrackID_Invalid)!.insertTimeRange(CMTimeRange(start:.zero,duration:CMTimeMinimum(total,music.duration)),of:a,at:.zero)
let title=AVMutableMetadataItem()
title.identifier = .commonIdentifierTitle
title.value = "云上贵民 · 贵州民族大学四季漫游" as NSString
let export=AVAssetExportSession(asset:mix,presetName:AVAssetExportPreset1920x1080)!
export.metadata=[title]
export.shouldOptimizeForNetworkUse=true
export.outputURL=output
export.outputFileType = .mp4
if FileManager.default.fileExists(atPath:output.path){try FileManager.default.removeItem(at:output)}
let done=DispatchSemaphore(value:0)
export.exportAsynchronously{done.signal()}
done.wait()
if export.status != .completed{fatalError(String(describing:export.error))}
let final=AVURLAsset(url:output)
let vs=final.tracks(withMediaType:.video)[0]
let audio=final.tracks(withMediaType:.audio)[0]
print("Verified",final.duration.seconds,vs.naturalSize,vs.nominalFrameRate,audio.timeRange.duration.seconds)
