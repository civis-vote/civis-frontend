// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

// webpack-dev-middleware@3 crashes on modern Node when requests arrive
// without headers (e.g. image assets) — serve the full content instead
const wdmUtil = require('webpack-dev-middleware/lib/util');
const origHandleRangeHeaders = wdmUtil.handleRangeHeaders;
wdmUtil.handleRangeHeaders = function (content, req, res) {
  if (!req || !req.headers) {
    res.setHeader('Accept-Ranges', 'bytes');
    return content;
  }
  return origHandleRangeHeaders(content, req, res);
};

module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage-istanbul-reporter'),
      require('@angular-devkit/build-angular/plugins/karma')
    ],
    client: {
      clearContext: false // leave Jasmine Spec Runner output visible in browser
    },
    coverageIstanbulReporter: {
      dir: require('path').join(__dirname, '../coverage/civis'),
      reports: ['html', 'lcovonly', 'text-summary'],
      fixWebpackSourcePaths: true
    },
    reporters: ['progress', 'kjhtml'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: ['Chrome'],
    singleRun: false,
    restartOnFileChange: true
  });
};
