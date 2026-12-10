const router = require('express').Router();

const Controller = require('../controllers/controller');
const { redirectIfAuthenticated } = require('../middlewares/auth');

router.get('/', Controller.landingPage);

router.get('/register',
  redirectIfAuthenticated,
  Controller.getRegister
);

router.post('/register',
  redirectIfAuthenticated,
  Controller.postRegister
);

router.get('/login',
  redirectIfAuthenticated,
  Controller.getLogin
);

router.post('/login',
  redirectIfAuthenticated,
  Controller.postLogin
);

router.get('/logout',
  Controller.logout
);

module.exports = router;