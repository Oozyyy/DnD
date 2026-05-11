const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/products', async (req, res) => {
  try {
    const query = `
      SELECT 
        products.id,
        products.title,
        products.description,
        products.price,
        users.full_name AS added_by
      FROM products
      LEFT JOIN users ON products.user_id = users.id
      ORDER BY products.id;
    `;

    const result = await pool.query(query);

    res.status(200).json({
      count: result.rowCount,
      products: result.rows
    });
  } catch (error) {
    console.error('Ошибка при получении товаров:', error);

    res.status(500).json({
      error: 'Ошибка сервера при загрузке товаров'
    });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const query = `
      SELECT 
        orders.id AS order_id,
        orders.customer_name,
        orders.order_date,
        products.title AS product_title,
        products.price,
        order_details.quantity,
        users.full_name AS manager_name
      FROM order_details
      JOIN orders ON order_details.order_id = orders.id
      JOIN products ON order_details.product_id = products.id
      LEFT JOIN users ON order_details.manager_id = users.id
      ORDER BY orders.order_date;
    `;

    const result = await pool.query(query);

    res.status(200).json({
      count: result.rowCount,
      orders: result.rows
    });
  } catch (error) {
    console.error('Ошибка при получении заказов:', error);

    res.status(500).json({
      error: 'Ошибка сервера при загрузке заказов'
    });
  }
});

router.get('/full-orders', async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT *
      FROM full_orders
      ORDER BY order_date;
      `
    );

    res.status(200).json({
      count: result.rowCount,
      orders: result.rows
    });
  } catch (error) {
    console.error('Ошибка при получении полного списка заказов:', error);

    res.status(500).json({
      error: 'Ошибка сервера при загрузке полного списка заказов'
    });
  }
});

module.exports = router;