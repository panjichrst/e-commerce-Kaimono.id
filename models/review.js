'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Review extends Model {
    static associate(models) {
      Review.belongsTo(models.User, { foreignKey: 'UserId' });
      Review.belongsTo(models.Product, { foreignKey: 'ProductId' });
    }
  }
  Review.init({
    comment: DataTypes.TEXT,
    rating: DataTypes.INTEGER,
    UserId: DataTypes.INTEGER,
    ProductId: DataTypes.INTEGER
  }, { sequelize, modelName: 'Review' });
  return Review;
};