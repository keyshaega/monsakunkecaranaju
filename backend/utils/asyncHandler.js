// Express 4 ga nangkep error dari fungsi async, jadi kita bungkus manual.
// wrapAll() ngebungkus semua fungsi di sebuah controller sekaligus.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const wrapAll = (controller) =>
  Object.fromEntries(Object.entries(controller).map(([name, fn]) => [name, wrap(fn)]));

module.exports = { wrap, wrapAll };
