const baseConfig = {
  require: ["StepDefinitions/*.ts"],
  requireModule: ["ts-node/register"],
  format: [
    "progress",
    "summary",
    "html:cucumber-report.html",
    "json:reports/cucumber-report.json",
    "allure-cucumberjs/reporter"
  ],
  formatOptions: {
    snippetInterface: "async-await"
  },
  strict: true,
  dryRun: false,
  parallel: 1,
  timeout: 120000
};

module.exports = {
  default: {
    ...baseConfig
  },
  snippets: {
    ...baseConfig,
    format: ["snippets", "summary"],
    dryRun: true
  },
  ui: {
    ...baseConfig,
    tags: "@ui"
  },
  api: {
    ...baseConfig,
    tags: "@api"
  }
};