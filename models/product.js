'use strict';
const { Model, Op } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    static associate(models) {
      Product.belongsTo(models.User, { foreignKey: 'UserId' });
      Product.belongsToMany(models.Category, {
        through: models.ProductCategory,
        foreignKey: 'ProductId',
        otherKey: 'CategoryId'
      });
      Product.hasMany(models.Review, { foreignKey: 'ProductId' });
    }

    get stockLabel() {
      if (this.stock <= 0) return 'Habis';
      if (this.stock <= 10) return 'Menipis';
      return 'Tersedia';
    }

    getSummary(formatRupiah) {
      const harga = formatRupiah(this.price)
      return `${this.productName} - ${harga} (${this.stockLabel})`;
    }

    static async getSellerCatalog({ search = '', sort = 'price_asc' } = {}) {
      const where = {};

      if (search && search.trim() !== '') {
        where.productName = {
          [Op.iLike]: `%${search.trim()}%`
        };
      }

      const order = sort === 'price_desc' ? [['price', 'DESC']] : [['price', 'ASC']];

      return await this.findAll({
        where,
        order,
        include: [
          {
            model: sequelize.models.Category,
            through: { attributes: [] }
          },
          {
            model: sequelize.models.User,
            attributes: ['id', 'username', 'email'],
            include: [{ model: sequelize.models.Profile, attributes: ['fullName'] }]
          },
          {
            model: sequelize.models.Review,
            attributes: ['id', 'rating']
          }
        ]
      });
    }
  }

  Product.init(
    {
      productName: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'Nama produk wajib diisi.' },
          notEmpty: { msg: 'Nama produk tidak boleh kosong.' },
          len: {
            args: [3, 120],
            msg: 'Nama produk minimal 3 karakter dan maksimal 120 karakter.'
          }
        }
      },
      price: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: { msg: 'Harga wajib diisi.' },
          notEmpty: { msg: 'Harga tidak boleh kosong.' },
          isInt: { msg: 'Harga harus berupa bilangan bulat.' },
          min: {
            args: [1000],
            msg: 'Harga minimal Rp 1.000.'
          }
        }
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: { msg: 'Stok wajib diisi.' },
          notEmpty: { msg: 'Stok tidak boleh kosong.' },
          isInt: { msg: 'Stok harus berupa bilangan bulat.' },
          min: {
            args: [0],
            msg: 'Stok tidak boleh kurang dari 0.'
          }
        }
      },
      imageUrl: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'URL gambar wajib diisi.' },
          notEmpty: { msg: 'URL gambar tidak boleh kosong.' },
          isUrl: { msg: 'Format URL gambar harus valid (diawali http:// atau https://).' }
        }
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notNull: { msg: 'Deskripsi produk wajib diisi.' },
          notEmpty: { msg: 'Deskripsi produk tidak boleh kosong.' },
          len: {
            args: [10, 1000],
            msg: 'Deskripsi produk minimal 10 karakter.'
          }
        }
      },
      UserId: {
        type: DataTypes.INTEGER,
        allowNull: false
      }
    },
    {
      sequelize,
      modelName: 'Product',
      hooks: {
        beforeValidate(product) {
          if (typeof product.productName === 'string') {
            product.productName = product.productName.trim();
          }
          if (!product.imageUrl || product.imageUrl.trim() === '') {
            product.imageUrl = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30';
          } else {
            product.imageUrl = product.imageUrl.trim();
          }
          if (typeof product.description === 'string') {
            product.description = product.description.trim();
          }
        }
      }
    }
  );

  return Product;
};