'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    let data = [
      { ProductId: 1, CategoryId: 1 }, // Sony WH-1000XM5 -> Electronics
      { ProductId: 2, CategoryId: 3 }, // Mechanical Keyboard RGB -> Gaming
      { ProductId: 3, CategoryId: 3 }, // Gaming Mouse Wireless -> Gaming
      { ProductId: 4, CategoryId: 2 }, // Oversized Hoodie Premium -> Fashion
      { ProductId: 5, CategoryId: 2 }, // Sneakers Urban Series -> Fashion
      { ProductId: 6, CategoryId: 1 }, // Smart Watch Pro -> Electronics
      { ProductId: 7, CategoryId: 5 }, // Yoga Matras Premium -> Sports
      { ProductId: 8, CategoryId: 5 }, // Protein Whey Isolate -> Sports
      { ProductId: 9, CategoryId: 6 }, // Skincare Brightening Set -> Beauty
      { ProductId: 10, CategoryId: 4 }, // Minimalist Desk Lamp -> Home & Living
      { ProductId: 11, CategoryId: 3 }  // PlayStation 5 Slim -> Gaming
    ]
    data.forEach(el => {
      el.createdAt = el.updatedAt = new Date()
    })
    await queryInterface.bulkInsert('ProductCategories', data, {})
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('ProductCategories', null, {})
  }
};