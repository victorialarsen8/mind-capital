/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: "widget",
  name: "ThoughtWidget",
  displayName: "Thought of the Day",
  deploymentTarget: "17.0",
  bundleIdentifier: ".ThoughtWidget",
  entitlements: {
    "com.apple.security.application-groups": ["group.com.mindcapital.app"],
  },
});
