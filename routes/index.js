const router = require('express').Router();

const authRouter = require('./auth');
const sellerRouter = require('./seller');

router.use('/', authRouter);
router.use('/seller', sellerRouter);

module.exports = router;