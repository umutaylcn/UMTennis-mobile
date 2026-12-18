const expo = require("eslint-config-expo/flat");
module.exports = [
  ...expo,
  { ignores: [".local/**", "dist/**", "android/**", "ios/**"] },
];
