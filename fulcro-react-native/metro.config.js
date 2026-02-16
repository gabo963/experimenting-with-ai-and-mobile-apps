const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.unstable_enablePackageExports = false;

const fs = require('fs');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.startsWith('./Libraries/')) {
    const basePath = path.resolve(
      context.originModulePath, '..', moduleName
    );
    const effectivePlatform = platform || 'ios';
    const platformExt = `.${effectivePlatform}.js`;
    if (fs.existsSync(basePath + platformExt)) {
      return { type: 'sourceFile', filePath: basePath + platformExt };
    }
    if (fs.existsSync(basePath + '.native.js')) {
      return { type: 'sourceFile', filePath: basePath + '.native.js' };
    }
    if (fs.existsSync(basePath + '.js')) {
      return { type: 'sourceFile', filePath: basePath + '.js' };
    }
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
