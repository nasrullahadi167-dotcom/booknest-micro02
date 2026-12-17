const bookService = require('../services/book.service');

async function getAllBooks(req, res, next) {
  try {
    const { books, categories } = await bookService.listBooks(req.query);
    return res.status(200).json({
      success: true,
      count: books.length,
      data: books,
      meta: {
        categories
      },
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function getBookById(req, res, next) {
  try {
    const book = await bookService.getBookById(req.params.id);
    return res.status(200).json({
      success: true,
      data: book,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function createBook(req, res, next) {
  try {
    const book = await bookService.createBook(req.body);
    return res.status(201).json({
      success: true,
      message: 'Buku berhasil ditambahkan ke katalog.',
      data: book,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function updateBook(req, res, next) {
  try {
    const book = await bookService.updateBook(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Data buku berhasil diperbarui.',
      data: book,
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteBook(req, res, next) {
  try {
    const deleted = await bookService.deleteBook(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Buku berhasil dihapus dari katalog.',
      data: { id: deleted.id, title: deleted.title },
      correlationId: req.correlationId
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
};
