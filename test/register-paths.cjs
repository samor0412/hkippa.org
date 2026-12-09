const Module = require('module')
const path = require('path')

const distSrcRoot = path.join(__dirname, '..', '.test-dist', 'src')
const originalResolveFilename = Module._resolveFilename

Module._resolveFilename = function (request, parent, isMain, options) {
  if (typeof request === 'string' && request.startsWith('@/')) {
    const mapped = path.join(distSrcRoot, request.slice(2))
    return originalResolveFilename.call(this, mapped, parent, isMain, options)
  }
  return originalResolveFilename.call(this, request, parent, isMain, options)
}
