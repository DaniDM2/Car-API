const sequelize = require('../config/database');
const Brand = require('./Brand');
const Car = require('./Car');

// Sync models with database
sequelize.sync({ alter: false })
  .then(() => {
    console.log('Models synchronized with database.');
  })
  .catch((err) => {
    console.error('Error synchronizing models:', err);
  });

module.exports = {
  sequelize,
  Brand,
  Car
};
