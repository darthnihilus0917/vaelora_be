const multer = require('multer');

// One optional proof-of-purchase image. 4 MB keeps it under Vercel's request
// limit; the website shrinks photos well below that before sending.
const single = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 1, fieldSize: 10 * 1024 },
}).single('proof');

module.exports = (req, res, next) => {
  single(req, res, (err) => {
    if (!err) return next();
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'That image is too large.' : 'That upload couldn’t be read.';
    next({ status: 400, message });
  });
};
