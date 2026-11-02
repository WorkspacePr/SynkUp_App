// Metro in SDK 54 accepts image paths as well as buffers. Parsing always uses patched upstream code.
const fs = require("node:fs");
const { Buffer } = require("node:buffer");
const upstream = require("image-size-upstream");

function imageSize(input) {
  if (typeof input !== "string") return upstream.imageSize(input);
  const descriptor = fs.openSync(input, "r");
  try {
    // Preserve the legacy API's 512 KiB header limit instead of reading an unbounded file.
    const header = Buffer.allocUnsafe(Math.min(fs.fstatSync(descriptor).size, 512 * 1024));
    const count = fs.readSync(descriptor, header, 0, header.length, 0);
    return upstream.imageSize(header.subarray(0, count));
  } finally {
    fs.closeSync(descriptor);
  }
}

module.exports = Object.assign(imageSize, upstream);
module.exports.imageSize = imageSize;
module.exports.default = imageSize;
