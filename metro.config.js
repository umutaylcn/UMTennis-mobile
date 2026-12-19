// On Windows, OneDrive placeholders can be classified as symlinks by readdir.
// Verify those entries with lstat before Metro attempts to read their targets.
if (process.platform === "win32") {
  const { Dirent, lstatSync } = require("node:fs");
  const path = require("node:path");
  const isLink = Dirent.prototype.isSymbolicLink;
  Dirent.prototype.isSymbolicLink = function () {
    if (!isLink.call(this)) return false;
    if (
      typeof this.parentPath !== "string" ||
      typeof this.name !== "string" ||
      !this.parentPath.startsWith(__dirname)
    )
      return true;
    return (
      lstatSync(path.join(this.parentPath, this.name), {
        throwIfNoEntry: false,
      })?.isSymbolicLink() ?? false
    );
  };
}
const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);
// Only the opt-in demo build resolves the offline fixture module.
if (process.env.UMTENNIS_DEMO === "1") {
  config.resolver.resolveRequest = (context, name, platform) =>
    context.resolveRequest(
      context,
      name === "./previewSchedule" ? "../../tests/previewSchedule" : name,
      platform,
    );
}
config.resolver.blockList = /[\\/]\.local[\\/]|[\\/]screenshots[\\/]/;
module.exports = config;
