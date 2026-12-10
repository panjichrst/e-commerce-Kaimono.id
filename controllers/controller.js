const bcrypt = require('bcryptjs');
const { User, Profile, Product, Category, ProductCategory, Review } = require('../models');
const helper = require('../helpers/formatter');

class Controller {
  static async landingPage(req, res) {
    try {
      res.render('landing', {
        title: 'Kaimono.id',
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async getRegister(req, res) {
    try {
      const { errors } = req.query;
      res.render('register', {
        title: 'Daftar Seller',
        errors,
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async postRegister(req, res) {
    try {
      const { username, email, password, fullName, phoneNumber, address } = req.body;

      const newUser = await User.create({
        username,
        email,
        password,
        role: 'seller'
      });

      await Profile.create({
        fullName,
        phoneNumber,
        address,
        UserId: newUser.id
      });

      res.redirect('/login?registered=1');
    } catch (error) {
      if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        let errors = error.errors.map((el) => el.message);
        res.redirect(`/register?errors=${errors}`);
      } else {
        res.send(error);
      }
    }
  }

  static async getLogin(req, res) {
    try {
      const { error, registered } = req.query;
      res.render('login', {
        title: 'Login Seller',
        error: error || null,
        registered: registered === '1',
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async postLogin(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.render('login', {
          title: 'Login Seller',
          error: 'Email dan password wajib diisi.',
          registered: false,
          currentUser: req.session.user || null
        });
      }

      const user = await User.findOne({
        where: { email },
        include: Profile
      });

      if (!user) {
        return res.render('login', {
          title: 'Login Seller',
          error: 'Email atau password tidak sesuai.',
          registered: false,
          currentUser: req.session.user || null
        });
      }

      const validPassword = user.password.startsWith('$2')
        ? bcrypt.compareSync(password, user.password)
        : password === user.password;

      if (!validPassword) {
        return res.render('login', {
          title: 'Login Seller',
          error: 'Email atau password tidak sesuai.',
          registered: false,
          currentUser: req.session.user || null
        });
      }

      if (user.role !== 'seller') {
        return res.render('login', {
          title: 'Login Seller',
          error: 'Akun ini bukan role Seller.',
          registered: false,
          currentUser: req.session.user || null
        });
      }

      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      };

      res.redirect('/seller/products');
    } catch (error) {
      res.send(error);
    }
  }

  static async logout(req, res) {
    try {
      req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/login');
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async sellerProducts(req, res) {
    try {
      const { search = '', sort = 'price_asc', notice = null } = req.query;
      const products = await Product.getSellerCatalog({ search, sort });

      res.render('seller/products', {
        title: 'Katalog Produk',
        products,
        search,
        sort,
        notice,
        helper,
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async getAddProduct(req, res) {
    try {
      const { errors } = req.query;
      const categories = await Category.findAll({
        attributes: { exclude: ['createdAt', 'updatedAt'] },
        order: [['name', 'ASC']]
      });

      res.render('seller/addProduct', {
        title: 'Tambah Produk',
        categories,
        errors,
        selectedCategoryIds: [],
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async postAddProduct(req, res) {
    try {
      const { productName, price, stock, imageUrl, description, categoryIds } = req.body;
      const selectedCategories = Array.isArray(categoryIds)
        ? categoryIds.map(Number)
        : categoryIds
          ? [Number(categoryIds)]
          : [];

      const createdProduct = await Product.create({
        productName,
        price,
        stock,
        imageUrl,
        description,
        UserId: req.session.user.id
      });

      if (selectedCategories.length > 0) {
        const rows = selectedCategories.map((CategoryId) => ({
          ProductId: createdProduct.id,
          CategoryId
        }));
        await ProductCategory.bulkCreate(rows);
      }

      res.redirect('/seller/products?notice=Produk berhasil ditambahkan');
    } catch (error) {
      if (error.name === 'SequelizeValidationError') {
        let errors = error.errors.map((el) => el.message);
        res.redirect(`/seller/products/add?errors=${errors}`);
      } else {
        res.send(error);
      }
    }
  }

  static async productDetail(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id, {
        include: [
          {
            model: Category,
            attributes: { exclude: ['createdAt', 'updatedAt'] },
            through: { attributes: [] }
          },
          {
            model: User,
            attributes: ['id', 'username', 'email', 'role'],
            include: {
              model: Profile,
              attributes: { exclude: ['createdAt', 'updatedAt'] }
            }
          },
          {
            model: Review,
            attributes: { exclude: ['createdAt', 'updatedAt'] },
            include: {
              model: User,
              attributes: ['id', 'username'],
              include: {
                model: Profile,
                attributes: ['fullName']
              }
            },
            order: [['id', 'DESC']]
          }
        ]
      });

      const avgRating =
        product.Reviews && product.Reviews.length > 0
          ? (
              product.Reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) /
              product.Reviews.length
            ).toFixed(1)
          : '0.0';

      res.render('seller/productDetail', {
        title: product.productName,
        product,
        avgRating,
        helper,
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async getEditProduct(req, res) {
    try {
      const { id } = req.params;
      const { errors } = req.query;

      const product = await Product.findByPk(id, {
        include: {
          model: Category,
          attributes: { exclude: ['createdAt', 'updatedAt'] }
        }
      });

      const categories = await Category.findAll({
        attributes: { exclude: ['createdAt', 'updatedAt'] },
        order: [['name', 'ASC']]
      });

      const selectedCategoryIds = product.Categories ? product.Categories.map((c) => c.id) : [];

      res.render('seller/editProduct', {
        title: `Edit ${product.productName}`,
        product,
        categories,
        errors,
        selectedCategoryIds,
        currentUser: req.session.user || null
      });
    } catch (error) {
      res.send(error);
    }
  }

  static async postEditProduct(req, res) {
    const { id } = req.params;
    try {
      const { productName, price, stock, imageUrl, description, categoryIds } = req.body;
      const selectedCategories = Array.isArray(categoryIds)
        ? categoryIds.map(Number)
        : categoryIds
          ? [Number(categoryIds)]
          : [];

      await Product.update(
        { productName, price, stock, imageUrl, description },
        { where: { id } }
      );

      await ProductCategory.destroy({ where: { ProductId: id } });
      if (selectedCategories.length > 0) {
        const rows = selectedCategories.map((CategoryId) => ({
          ProductId: Number(id),
          CategoryId
        }));
        await ProductCategory.bulkCreate(rows);
      }

      res.redirect('/seller/products?notice=Produk berhasil diupdate');
    } catch (error) {
      if (error.name === 'SequelizeValidationError') {
        let errors = error.errors.map((el) => el.message);
        res.redirect(`/seller/products/${id}/edit?errors=${errors}`);
      } else {
        res.send(error);
      }
    }
  }

  static deleteProduct(req, res) {
    const { id } = req.params;

    Product.findByPk(id)
      .then((product) => {
        return ProductCategory.destroy({ where: { ProductId: product.id } }).then(() => product);
      })
      .then((product) => {
        return Review.destroy({ where: { ProductId: product.id } }).then(() => product);
      })
      .then((product) => {
        return product.destroy();
      })
      .then(() => {
        res.redirect('/seller/products?notice=Produk berhasil dihapus');
      })
      .catch((error) => {
        res.send(error);
      });
  }
}

module.exports = Controller;