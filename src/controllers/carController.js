const { Car, Brand } = require('../models');

// Create a new car
exports.createCar = async (req, res) => {
  try {
    const { brand_id, model, year, price, color, doors_num, engine_type } = req.body;

    if (!brand_id || !model) {
      return res.status(400).json({ message: 'Brand ID and model are required' });
    }

    const brand = await Brand.findByPk(brand_id);
    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    const car = await Car.create({
      brand_id,
      model,
      year,
      price,
      color,
      doors_num,
      engine_type
    });

    res.status(201).json({
      message: 'Car created successfully',
      car
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating car', error: error.message });
  }
};

// Get all cars with brand information
exports.getAllCars = async (req, res) => {
  try {
    const cars = await Car.findAll({
      include: [{ model: Brand, attributes: ['id', 'name'] }]
    });
    res.status(200).json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cars', error: error.message });
  }
};

// Get a car by ID
exports.getCarById = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id, {
      include: [{ model: Brand, attributes: ['id', 'name'] }]
    });

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.status(200).json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching car', error: error.message });
  }
};

// Update a car
exports.updateCar = async (req, res) => {
  try {
    const { id } = req.params;
    const { brand_id, model, year, price, color, doors_num, engine_type } = req.body;

    const car = await Car.findByPk(id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (brand_id) {
      const brand = await Brand.findByPk(brand_id);
      if (!brand) {
        return res.status(404).json({ message: 'Brand not found' });
      }
      car.brand_id = brand_id;
    }

    if (model) car.model = model;
    if (year) car.year = year;
    if (price) car.price = price;
    if (color) car.color = color;
    if (doors_num) car.doors_num = doors_num;
    if (engine_type) car.engine_type = engine_type;

    await car.save();
    res.status(200).json({
      message: 'Car updated successfully',
      car
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating car', error: error.message });
  }
};

// Delete a car
exports.deleteCar = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    await car.destroy();
    res.status(200).json({ message: 'Car deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting car', error: error.message });
  }
};
