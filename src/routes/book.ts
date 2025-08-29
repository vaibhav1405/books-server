import express, { Request, Response } from 'express';
import { fetchBookRating, fetchBooksDetails, fetchBookSummary, getFeaturedBooks } from '../services/bookService';
import { bookGenre } from '../helper/const';
const AnnasArchiveScraper = require('anna-archieve');
const bookRouter = express.Router();

const scraper = new AnnasArchiveScraper({
  headless: true,
  timeout: 30000,
  retryAttempts: 3,
  waitTime: 8000
});

// ✅ Get details of a specific book by ISBN
bookRouter.get("/details/:isbn", async (req: Request, res: Response) => {
    const { isbn } = req.params;
    const bookInfo = await fetchBooksDetails(isbn as string)
    res.status(200).json(bookInfo);
});

// ✅ Download book by ISBN
bookRouter.get("/download/:isbn", async (req: Request, res: Response) => {
    const { isbn } = req.params;
    const downloadLink = await scraper.downloadBook(isbn);
    res.status(200).json({ message: "Download attempted", link: downloadLink });
  });

// ✅ LLM-generated summary of book
bookRouter.get("/summary/:isbn", async (req: Request, res: Response) => {
  try {
    const { isbn } = req.params;
    const bookInfo = await fetchBooksDetails(isbn as string);

    if (!bookInfo) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { title = "", authors = [] } = bookInfo;
    const authorName = Array.isArray(authors) ? authors.join(", ") : authors;

    const summaryBook = await fetchBookSummary(title, authorName);

    res.status(200).json({
      isbn,
      title,
      authors,
      summary: summaryBook,
    });
  } catch (error) {
    console.error("Error generating summary:", error);
    res.status(500).json({ error: "Failed to generate summary" });
  }
});


// ✅ Get external download links (e.g., Anna’s Archive)
bookRouter.get("/download/links", async (req: Request, res: Response) => {
    const { isbn } = req.params;
    const downloadLink = await scraper.searchBooks(isbn);
    res.status(200).json({ message: "Download attempted", link: downloadLink });
});

// ✅ Get stats of a book (e.g., download times)
bookRouter.get("/stats/:isbn", async (req: Request, res: Response) => {
    const { isbn } = req.params;
    const rating = await fetchBookRating(parseInt(isbn));
    res.status(200).json(rating);
});

// ✅ Get featured books with pagination/sorting support
bookRouter.get("/featured", async (req: Request, res: Response) => {
  const randomIndex = Math.floor(Math.random() * bookGenre.length);
  const featuredBooks = await getFeaturedBooks(bookGenre[randomIndex]);
  res.status(200).json(featuredBooks);
  
});

export default bookRouter;
