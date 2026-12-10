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
      const { error, errors, registered } = req.query;
      res.render('login', {
        title: 'Login Seller',
        error: error || null,
        errors: errors || null,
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

      let errors = [];
      if (!email) {
        errors.push('Email wajib diisi.');
      }
      if (!password) {
        errors.push('Password wajib diisi.');
      }
      if (email && !email.includes('@')) {
        errors.push('Format email tidak valid.');
      }
      if (password && password.length < 5) {
        errors.push('Password minimal 5 karakter.');
      }
      if (errors.length) {
        return res.redirect(`/login?errors=${errors}`);
      }

      const user = await User.findOne({
        where: { email },
        include: Profile
      });

      if (!user) {
        return res.redirect('/login?errors=Email atau password tidak sesuai.');
      }

      const validPassword = user.password.startsWith('$2')
        ? bcrypt.compareSync(password, user.password)
        : password === user.password;

      if (!validPassword) {
        return res.redirect('/login?errors=Email atau password tidak sesuai.');
      }

      if (user.role !== 'seller') {
        return res.redirect('/login?errors=Akun ini bukan role Seller.');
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
      const { productName, price, stock, description, categoryIds } = req.body;
      const selectedCategories = Array.isArray(categoryIds)
        ? categoryIds.map(Number)
        : categoryIds
          ? [Number(categoryIds)]
          : [];

      const imageUrl = req.file ? req.file.filename : '';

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
      const product = await Product.findByPk(id);
      if (!product) {
        return res.redirect('/seller/products?notice=Produk tidak ditemukan');
      }

      const { productName, price, stock, description, categoryIds } = req.body;
      const selectedCategories = Array.isArray(categoryIds)
        ? categoryIds.map(Number)
        : categoryIds
          ? [Number(categoryIds)]
          : [];

      const imageUrl = req.file ? req.file.filename : product.imageUrl;

      await product.update({
        productName,
        price,
        stock,
        imageUrl,
        description
      });

      await ProductCategory.destroy({ where: { ProductId: product.id } });
      if (selectedCategories.length > 0) {
        const rows = selectedCategories.map((CategoryId) => ({
          ProductId: product.id,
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

  static async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByPk(id);

      await ProductCategory.destroy({ where: { ProductId: product.id } });
      await Review.destroy({ where: { ProductId: product.id } });
      await product.destroy();

      res.redirect('/seller/products?notice=Produk berhasil dihapus');
    } catch (error) {
      res.send(error);
    }
  }
}

module.exports = Controller;