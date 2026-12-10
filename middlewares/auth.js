function isSeller(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.redirect('/login?error=Silakan login terlebih dahulu.');
  }

  if (req.session.user.role !== 'seller') {
    return res.status(403).render('login', {
      title: 'Login Seller',
      error: 'Akses ditolak. Halaman ini khusus untuk role Seller.',
      registered: false,
      currentUser: req.session.user
    });
  }

  next();
}

function redirectIfAuthenticated(req, res, next) {
  if (req.session && req.session.user && req.session.user.role === 'seller') {
    return res.redirect('/seller/products');
  }
  next();
}

module.exports = {
  isSeller,
  redirectIfAuthenticated
};