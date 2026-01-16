const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Brand = require('./Brand');

const Car = sequelize.define('Car', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  brand_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Brand,
      key: 'id'
    }
  },
  model: {
    type: DataTypes.STRING,
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER
  },
  price: {
    type: DataTypes.DECIMAL(10, 2)
  },
  color: {
    type: DataTypes.STRING
  },
  doors_num: {
    type: DataTypes.INTEGER
  },
  engine_type: {
    type: DataTypes.STRING
  }
}, {
  tableName: 'car',
  timestamps: false
});

Car.belongsTo(Brand, { foreignKey: 'brand_id' });
Brand.hasMany(Car, { foreignKey: 'brand_id' });

module.exports = Car;
