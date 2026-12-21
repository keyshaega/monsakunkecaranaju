// Express 4 tidak otomatis menangkap error dari fungsi async, jadi perlu dibungkus manual.
// Bungkus satu handler async agar promise yang reject langsung diteruskan ke middleware error (next)
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Bungkus semua fungsi/method di dalam sebuah object controller sekaligus
const wrapAll = (controller) =>
  Object.fromEntries(Object.entries(controller).map(([name, fn]) => [name, wrap(fn)]));

module.exports = { wrap, wrapAll };
