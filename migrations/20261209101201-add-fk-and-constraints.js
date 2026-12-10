'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Profiles', 'UserId', {
      type: Sequelize.INTEGER,
      allowNull: false
    });
    await queryInterface.addColumn('Products', 'UserId', {
      type: Sequelize.INTEGER,
      allowNull: false
    });
    await queryInterface.addColumn('Reviews', 'UserId', {
      type: Sequelize.INTEGER,
      allowNull: false
    });
    await queryInterface.addColumn('Reviews', 'ProductId', {
      type: Sequelize.INTEGER,
      allowNull: false
    });

    await queryInterface.addConstraint('Profiles', {
      fields: ['UserId'],
      type: 'foreign key',
      name: 'fk_profiles_user_id',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('Products', {
      fields: ['UserId'],
      type: 'foreign key',
      name: 'fk_products_user_id',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('ProductCategories', {
      fields: ['ProductId'],
      type: 'foreign key',
      name: 'fk_product_categories_product_id',
      references: { table: 'Products', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('ProductCategories', {
      fields: ['CategoryId'],
      type: 'foreign key',
      name: 'fk_product_categories_category_id',
      references: { table: 'Categories', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('Reviews', {
      fields: ['UserId'],
      type: 'foreign key',
      name: 'fk_reviews_user_id',
      references: { table: 'Users', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('Reviews', {
      fields: ['ProductId'],
      type: 'foreign key',
      name: 'fk_reviews_product_id',
      references: { table: 'Products', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('Reviews', 'fk_reviews_product_id');
    await queryInterface.removeConstraint('Reviews', 'fk_reviews_user_id');
    await queryInterface.removeConstraint('ProductCategories', 'fk_product_categories_category_id');
    await queryInterface.removeConstraint('ProductCategories', 'fk_product_categories_product_id');
    await queryInterface.removeConstraint('Products', 'fk_products_user_id');
    await queryInterface.removeConstraint('Profiles', 'fk_profiles_user_id');

    await queryInterface.removeColumn('Reviews', 'ProductId');
    await queryInterface.removeColumn('Reviews', 'UserId');
    await queryInterface.removeColumn('Products', 'UserId');
    await queryInterface.removeColumn('Profiles', 'UserId');
  }
};
