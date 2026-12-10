'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    let data = require("../data/review.json")
    data.forEach(el => {
      delete el.id,
      el.createdAt = el.updatedAt = new Date()
    })
    await queryInterface.bulkInsert('Reviews', data, {})
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Reviews', null, {})
  }
};