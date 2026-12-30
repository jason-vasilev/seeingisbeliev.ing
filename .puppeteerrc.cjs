// Why: Unlighthouse brings Puppeteer, whose install script downloads two
// browsers (about 600 MB). Unlighthouse uses the Chrome already on the
// machine, so the download is wasted.
module.exports = { skipDownload: true };
