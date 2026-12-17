const prisma = require('../config/prisma');
const { AppError } = require('../middleware/error.middleware');

function slugify(value) {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function listBooks(query = {}) {
  const { search, category, categoryId, featured, sort } = query;

  const where = {};

  if (search && search.trim()) {
    const term = search.trim();
    where.OR = [
      { title: { contains: term, mode: 'insensitive' } },
      { author: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
      { category: { name: { contains: term, mode: 'insensitive' } } }
    ];
  }

  if (category && category.trim()) {
    const cat = category.trim();
    where.category = {
      OR: [
        { slug: { equals: cat, mode: 'insensitive' } },
        { name: { equals: cat, mode: 'insensitive' } }
      ]
    };
  }

  if (categoryId !== undefined && categoryId !== '') {
    const parsedCatId = Number(categoryId);
    if (!Number.isInteger(parsedCatId) || parsedCatId <= 0) {
      throw new AppError(400, 'INVALID_CATEGORY_ID', 'Parameter categoryId harus berupa bilangan bulat positif.');
    }
    where.categoryId = parsedCatId;
  }

  if (featured === 'true') {
    where.isFeatured = true;
  }

  let orderBy = { id: 'asc' };
  if (sort === 'price_asc') orderBy = { price: 'asc' };
  else if (sort === 'price_desc') orderBy = { price: 'desc' };
  else if (sort === 'latest') orderBy = { createdAt: 'desc' };
  else if (sort === 'rating') orderBy = { rating: 'desc' };

  const [books, categories] = await Promise.all([
    prisma.book.findMany({
      where,
      include: { category: true },
      orderBy
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { books: true }
        }
      }
    })
  ]);

  return {
    books,
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      bookCount: c._count.books
    }))
  };
}

async function getBookById(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(404, 'BOOK_NOT_FOUND', `Buku dengan ID ${rawId} tidak ditemukan.`);
  }

  const book = await prisma.book.findUnique({
    where: { id },
    include: { category: true }
  });

  if (!book) {
    throw new AppError(404, 'BOOK_NOT_FOUND', `Buku dengan ID ${id} tidak ditemukan.`);
  }

  return book;
}

async function resolveCategoryId(payload) {
  if (payload.categoryId !== undefined) {
    const catId = Number(payload.categoryId);
    const existing = await prisma.category.findUnique({ where: { id: catId } });
    if (!existing) {
      throw new AppError(400, 'CATEGORY_NOT_FOUND', `Kategori dengan ID ${catId} tidak ditemukan.`);
    }
    return existing.id;
  }

  if (payload.categoryName && String(payload.categoryName).trim()) {
    const name = String(payload.categoryName).trim();
    const slug = slugify(name);
    const cat = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug }
    });
    return cat.id;
  }

  // Fallback to first existing category or create 'Umum'
  const firstCategory = await prisma.category.findFirst({ orderBy: { id: 'asc' } });
  if (firstCategory) return firstCategory.id;

  const defaultCat = await prisma.category.create({
    data: { name: 'Umum', slug: 'umum', description: 'Kategori buku umum' }
  });
  return defaultCat.id;
}

async function createBook(payload) {
  const { title, author, isbn, description, price, stock, coverUrl, publishedYear, rating, isFeatured } = payload;

  if (!title || !String(title).trim()) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Field title wajib diisi.');
  }
  if (!author || !String(author).trim()) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Field author wajib diisi.');
  }

  const parsedPrice = Number(price);
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Field price harus berupa angka lebih dari 0.');
  }

  const parsedStock = stock === undefined ? 10 : Number(stock);
  if (!Number.isInteger(parsedStock) || parsedStock < 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Field stock harus berupa bilangan bulat >= 0.');
  }

  const categoryId = await resolveCategoryId(payload);
  const generatedIsbn = isbn && String(isbn).trim()
    ? String(isbn).trim()
    : `978-602-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 9)}`;

  const created = await prisma.book.create({
    data: {
      title: String(title).trim(),
      author: String(author).trim(),
      isbn: generatedIsbn,
      description: description ? String(description).trim() : `Buku ${String(title).trim()} karya ${String(author).trim()}.`,
      price: Math.round(parsedPrice),
      stock: parsedStock,
      coverUrl: coverUrl && String(coverUrl).trim() ? String(coverUrl).trim() : '/covers/default-book.svg',
      publishedYear: publishedYear ? Number(publishedYear) : new Date().getFullYear(),
      rating: rating ? Number(rating) : 4.8,
      isFeatured: Boolean(isFeatured),
      categoryId
    },
    include: { category: true }
  });

  return created;
}

async function updateBook(rawId, payload) {
  const existing = await getBookById(rawId);

  const data = {};
  if (payload.title !== undefined) {
    if (!String(payload.title).trim()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Field title tidak boleh kosong.');
    }
    data.title = String(payload.title).trim();
  }
  if (payload.author !== undefined) {
    if (!String(payload.author).trim()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Field author tidak boleh kosong.');
    }
    data.author = String(payload.author).trim();
  }
  if (payload.isbn !== undefined) data.isbn = String(payload.isbn).trim();
  if (payload.description !== undefined) data.description = String(payload.description).trim();
  if (payload.price !== undefined) {
    const parsedPrice = Number(payload.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Field price harus lebih dari 0.');
    }
    data.price = Math.round(parsedPrice);
  }
  if (payload.stock !== undefined) {
    const parsedStock = Number(payload.stock);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Field stock harus bilangan bulat >= 0.');
    }
    data.stock = parsedStock;
  }
  if (payload.coverUrl !== undefined) data.coverUrl = String(payload.coverUrl).trim();
  if (payload.publishedYear !== undefined) data.publishedYear = Number(payload.publishedYear);
  if (payload.rating !== undefined) data.rating = Number(payload.rating);
  if (payload.isFeatured !== undefined) data.isFeatured = Boolean(payload.isFeatured);

  if (payload.categoryId !== undefined || payload.categoryName !== undefined) {
    data.categoryId = await resolveCategoryId(payload);
  }

  return prisma.book.update({
    where: { id: existing.id },
    data,
    include: { category: true }
  });
}

async function deleteBook(rawId) {
  const existing = await getBookById(rawId);
  await prisma.book.delete({ where: { id: existing.id } });
  return existing;
}

module.exports = {
  listBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
};
