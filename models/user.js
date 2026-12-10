'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasOne(models.Profile, { foreignKey: 'UserId' });
      User.hasMany(models.Product, { foreignKey: 'UserId' });
      User.hasMany(models.Review, { foreignKey: 'UserId' });
    }
  }
  User.init(
    {
      username: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'Username wajib diisi.' },
          notEmpty: { msg: 'Username tidak boleh kosong.' }
        }
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: { msg: 'Email sudah terdaftar.' },
        validate: {
          notNull: { msg: 'Email wajib diisi.' },
          notEmpty: { msg: 'Email tidak boleh kosong.' },
          isEmail: { msg: 'Format email tidak valid.' }
        }
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'Password wajib diisi.' },
          notEmpty: { msg: 'Password tidak boleh kosong.' },
          len: { args: [5, 100], msg: 'Password minimal 5 karakter.' }
        }
      },
      role: DataTypes.STRING
    },
    {
      sequelize,
      modelName: 'User',
      hooks: {
        beforeCreate(user) {
          if (user.password && !user.password.startsWith('$2')) {
            user.password = bcrypt.hashSync(user.password, 10);
          }
        }
      }
    }
  );
  return User;
};