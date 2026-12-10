const router = require('express').Router();

const Controller = require('../controllers/controller');
const { isSeller } = require('../middlewares/auth');
const upload = require('../helpers/multer');

router.use(isSeller);

router.get('/products', Controller.sellerProducts);

router.get('/products/add',
  Controller.getAddProduct
);

router.post('/products/add',upload.single('image'),
  Controller.postAddProduct
);

router.get('/products/:id',
  Controller.productDetail
);

router.get('/products/:id/edit',
  Controller.getEditProduct
);

router.post(
  '/products/:id/edit',
  upload.single('image'),
  Controller.postEditProduct
);

router.get('/products/:id/delete',
  Controller.deleteProduct
);

module.exports = router;