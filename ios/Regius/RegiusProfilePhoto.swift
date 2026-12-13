import Foundation
import PhotosUI
import React
import UIKit
import UniformTypeIdentifiers

@objc(RegiusProfilePhoto)
class RegiusProfilePhoto: NSObject, PHPickerViewControllerDelegate, UIAdaptivePresentationControllerDelegate {
  private var pendingResolve: RCTPromiseResolveBlock?
  private var pendingReject: RCTPromiseRejectBlock?

  private static let photosFolderName = "regius-profile-photos"
  private static let maxDimension: CGFloat = 1024

  @objc
  static func requiresMainQueueSetup() -> Bool {
    return false
  }

  private func photosDirectoryURL() throws -> URL {
    let appSupport = try FileManager.default.url(
      for: .applicationSupportDirectory,
      in: .userDomainMask,
      appropriateFor: nil,
      create: true
    )
    let dir = appSupport.appendingPathComponent(Self.photosFolderName, isDirectory: true)
    if !FileManager.default.fileExists(atPath: dir.path) {
      try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    }
    return dir
  }

  private func urlFromPathOrUri(_ value: String) -> URL {
    if value.hasPrefix("file://"), let url = URL(string: value) {
      return url
    }
    return URL(fileURLWithPath: value)
  }

  private func topViewController() -> UIViewController? {
    let scenes = UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .filter { $0.activationState == .foregroundActive || $0.activationState == .foregroundInactive }

    let keyWindow = scenes
      .flatMap { $0.windows }
      .first { $0.isKeyWindow }
      ?? scenes.first?.windows.first

    var root = keyWindow?.rootViewController
    while let presented = root?.presentedViewController {
      root = presented
    }
    return root
  }

  private func finishPicker(result: [String: String]?) {
    let resolve = pendingResolve
    pendingResolve = nil
    pendingReject = nil
    resolve?(result as Any)
  }

  private func failPicker(code: String, message: String, error: Error? = nil) {
    let reject = pendingReject
    pendingResolve = nil
    pendingReject = nil
    reject?(code, message, error)
  }

  private func normalizeAndResizeImage(_ image: UIImage) -> UIImage {
    let size = image.size
    let maxSide = max(size.width, size.height)
    let scaleRatio = maxSide > Self.maxDimension ? Self.maxDimension / maxSide : 1.0
    let targetSize = CGSize(
      width: floor(size.width * scaleRatio),
      height: floor(size.height * scaleRatio)
    )

    let format = UIGraphicsImageRendererFormat.default()
    format.scale = 1.0
    let renderer = UIGraphicsImageRenderer(size: targetSize, format: format)
    return renderer.image { _ in
      image.draw(in: CGRect(origin: .zero, size: targetSize))
    }
  }

  private func writeStagedJpeg(_ image: UIImage) throws -> URL {
    let normalized = normalizeAndResizeImage(image)
    guard let data = normalized.jpegData(compressionQuality: 0.9) else {
      throw NSError(
        domain: "RegiusProfilePhoto",
        code: 1001,
        userInfo: [NSLocalizedDescriptionKey: "Could not encode selected image."]
      )
    }
    let fileName = "regius_photo_stage_\(UUID().uuidString).jpg"
    let destURL = FileManager.default.temporaryDirectory.appendingPathComponent(fileName)
    try data.write(to: destURL, options: .atomic)
    return destURL
  }

  @objc
  func pickPhoto(
    _ resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    DispatchQueue.main.async {
      if self.pendingResolve != nil {
        reject("PICKER_BUSY", "Photo picker is already open.", nil)
        return
      }

      guard let presenter = self.topViewController() else {
        reject("NO_VIEW_CONTROLLER", "Unable to present photo picker.", nil)
        return
      }

      self.pendingResolve = resolve
      self.pendingReject = reject

      var config = PHPickerConfiguration(photoLibrary: .shared())
      config.filter = .images
      config.selectionLimit = 1

      let picker = PHPickerViewController(configuration: config)
      picker.delegate = self
      picker.presentationController?.delegate = self
      presenter.present(picker, animated: true)
    }
  }

  func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
    finishPicker(result: nil)
  }

  func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
    picker.dismiss(animated: true)

    guard let itemProvider = results.first?.itemProvider else {
      finishPicker(result: nil)
      return
    }

    if itemProvider.canLoadObject(ofClass: UIImage.self) {
      itemProvider.loadObject(ofClass: UIImage.self) { [weak self] object, error in
        guard let self = self else { return }
        if let image = object as? UIImage {
          do {
            let stagedURL = try self.writeStagedJpeg(image)
            self.finishPicker(result: ["uri": stagedURL.absoluteString])
          } catch {
            self.failPicker(code: "STAGE_FAILED", message: error.localizedDescription, error: error)
          }
        } else {
          self.failPicker(
            code: "LOAD_FAILED",
            message: error?.localizedDescription ?? "Could not load selected photo.",
            error: error
          )
        }
      }
      return
    }

    let typeId = UTType.image.identifier
    if itemProvider.hasItemConformingToTypeIdentifier(typeId) {
      itemProvider.loadDataRepresentation(forTypeIdentifier: typeId) { [weak self] data, error in
        guard let self = self else { return }
        if let data = data, let image = UIImage(data: data) {
          do {
            let stagedURL = try self.writeStagedJpeg(image)
            self.finishPicker(result: ["uri": stagedURL.absoluteString])
          } catch {
            self.failPicker(code: "STAGE_FAILED", message: error.localizedDescription, error: error)
          }
        } else {
          self.failPicker(
            code: "LOAD_FAILED",
            message: error?.localizedDescription ?? "Could not load selected photo.",
            error: error
          )
        }
      }
      return
    }

    failPicker(code: "UNSUPPORTED_TYPE", message: "Selected item is not a supported image.")
  }

  @objc
  func commitPhoto(
    _ stagedUri: String,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    DispatchQueue.global(qos: .userInitiated).async {
      do {
        let sourceURL = self.urlFromPathOrUri(stagedUri)
        guard FileManager.default.fileExists(atPath: sourceURL.path) else {
          reject("MISSING_STAGED_FILE", "Selected photo is no longer available.", nil)
          return
        }

        let dir = try self.photosDirectoryURL()
        let timestamp = Int(Date().timeIntervalSince1970 * 1000)
        let shortId = String(UUID().uuidString.prefix(8)).lowercased()
        let fileName = "avatar_\(timestamp)_\(shortId).jpg"
        let destURL = dir.appendingPathComponent(fileName)

        try FileManager.default.copyItem(at: sourceURL, to: destURL)
        resolve([
          "fileName": fileName,
          "uri": destURL.absoluteString,
        ])
      } catch {
        reject("COMMIT_FAILED", error.localizedDescription, error)
      }
    }
  }

  @objc
  func resolvePhotoUri(
    _ reference: String,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    let trimmed = reference.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else {
      resolve(nil)
      return
    }

    DispatchQueue.global(qos: .utility).async {
      do {
        if trimmed.hasPrefix("file://") || trimmed.hasPrefix("/") {
          let directURL = self.urlFromPathOrUri(trimmed)
          if FileManager.default.fileExists(atPath: directURL.path) {
            resolve(directURL.absoluteString)
            return
          }
          let dir = try self.photosDirectoryURL()
          let fallbackURL = dir.appendingPathComponent(directURL.lastPathComponent)
          if FileManager.default.fileExists(atPath: fallbackURL.path) {
            resolve(fallbackURL.absoluteString)
            return
          }
          resolve(nil)
          return
        }

        let dir = try self.photosDirectoryURL()
        let fileURL = dir.appendingPathComponent(trimmed)
        if FileManager.default.fileExists(atPath: fileURL.path) {
          resolve(fileURL.absoluteString)
        } else {
          resolve(nil)
        }
      } catch {
        resolve(nil)
      }
    }
  }

  @objc
  func deleteFile(
    _ filePathOrRef: String,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    let trimmed = filePathOrRef.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else {
      resolve(nil)
      return
    }

    DispatchQueue.global(qos: .utility).async {
      do {
        let targetURL: URL
        if trimmed.hasPrefix("file://") || trimmed.hasPrefix("/") {
          targetURL = self.urlFromPathOrUri(trimmed)
        } else {
          let dir = try self.photosDirectoryURL()
          targetURL = dir.appendingPathComponent(trimmed)
        }

        if FileManager.default.fileExists(atPath: targetURL.path) {
          try FileManager.default.removeItem(at: targetURL)
        }
      } catch {
        // Ignore cleanup errors for missing/stale files
      }
      resolve(nil)
    }
  }
}
