const express = require('express');
const bookController = require('../controllers/book.controller');

const router = express.Router();

// Exactly 5 business REST endpoints for Book Catalog Service
router.get('/', bookController.getAllBooks);
router.post('/', bookController.createBook);
router.get('/:id', bookController.getBookById);
router.put('/:id', bookController.updateBook);
router.delete('/:id', bookController.deleteBook);

module.exports = router;
