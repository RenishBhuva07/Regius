#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(RegiusProfilePhoto, NSObject)

RCT_EXTERN_METHOD(
  pickPhoto:(RCTPromiseResolveBlock)resolve
  rejecter:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(
  commitPhoto:(NSString *)stagedUri
  resolver:(RCTPromiseResolveBlock)resolve
  rejecter:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(
  resolvePhotoUri:(NSString *)reference
  resolver:(RCTPromiseResolveBlock)resolve
  rejecter:(RCTPromiseRejectBlock)reject
)

RCT_EXTERN_METHOD(
  deleteFile:(NSString *)filePathOrRef
  resolver:(RCTPromiseResolveBlock)resolve
  rejecter:(RCTPromiseRejectBlock)reject
)

@end
