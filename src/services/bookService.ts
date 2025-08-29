import axios from "axios";
import { callGroqAPI } from "../helper/utils";

export interface Book {
  bookId: string;
  selfLink: string;
  title: string;
  authors: string[];
  publisher: string;
  description: string;
  isbn_10?: string;
  isbn_13?: string;
  pageCount: number;
  categories: string[];
  maturityRating: string;
  imageLinks?: {
    smallThumbnail?: string;
    thumbnail?: string;
  };
  buyLink?: string;
  retailPrice?: {
    amount: number;
    currencyCode: string;
  };
}

export const fetchBooks = async (
  query: string,
  page: number = 1,
  limit: number = 10
): Promise<Book[]> => {
  const apiUrl = process.env.BOOKS_ENDPOINT!;
  const startIndex = (page - 1) * limit;

  try {
    const params = {
      q: query,
      key: process.env.BOOKS_API_KEY,
      startIndex,
      maxResults: limit,
      orderBy: "relevance",
    };

    const response = await axios.get(apiUrl, { params });

    const books: Book[] = (response.data.items || []).map((item: any) => {
      const volumeInfo = item.volumeInfo || {};
      const saleInfo = item.saleInfo || {};
      const industryIds = volumeInfo.industryIdentifiers || [];

      return {
        bookId: item.id,
        selfLink: item.selfLink,
        title: volumeInfo.title,
        authors: volumeInfo.authors || [],
        publisher: volumeInfo.publisher || "",
        description: volumeInfo.description || "",
        isbn_10:
          industryIds.find((id: any) => id.type === "ISBN_10")?.identifier ||
          undefined,
        isbn_13:
          industryIds.find((id: any) => id.type === "ISBN_13")?.identifier ||
          undefined,
        pageCount: volumeInfo.pageCount || 0,
        categories: volumeInfo.categories || [],
        maturityRating: volumeInfo.maturityRating || "",
        imageLinks: volumeInfo.imageLinks || {},
        buyLink: saleInfo.buyLink,
        retailPrice: saleInfo.retailPrice
          ? {
              amount: saleInfo.retailPrice.amount,
              currencyCode: saleInfo.retailPrice.currencyCode,
            }
          : undefined,
      };
    });

    return books;
  } catch (error) {
    console.error("Error fetching books:", error);
    throw error;
  }
};


export const fetchBooksDetails = async (isbn: string): Promise<Book | null> => {
  const apiUrl = process.env.BOOKS_ENDPOINT!;
  
  try {
    const params = {
      q: `isbn:${isbn}`,
      key: process.env.BOOKS_API_KEY,
    };

    const response = await axios.get(apiUrl, { params });

    if (response.data.items && response.data.items.length > 0) {
      const item = response.data.items[0];
      const volumeInfo = item.volumeInfo || {};
      const industryIds = volumeInfo.industryIdentifiers || [];

      return {
        bookId: item.id,
        selfLink: item.selfLink,
        title: volumeInfo.title,
        authors: volumeInfo.authors || [],
        publisher: volumeInfo.publisher || "",
        description: volumeInfo.description || "",
        isbn_10:
          industryIds.find((id: any) => id.type === "ISBN_10")?.identifier ||
          undefined,
        isbn_13:
          industryIds.find((id: any) => id.type === "ISBN_13")?.identifier ||
          undefined,
        pageCount: volumeInfo.pageCount || 0,
        categories: volumeInfo.categories || [],
        maturityRating: volumeInfo.maturityRating || "",
        imageLinks: volumeInfo.imageLinks || {},
        buyLink: item.saleInfo?.buyLink,
        retailPrice: item.saleInfo?.retailPrice
          ? {
              amount: item.saleInfo.retailPrice.amount,
              currencyCode: item.saleInfo.retailPrice.currencyCode,
            }
          : undefined,
      };
    }

    return null;
  } catch (error) {
    console.error("Error fetching book details:", error);
    throw error;
  }
}


export const fetchBookSummary = async (
  bookName: string,
  author: string
): Promise<string> => {
  const prompt = `Provide Summary of book in 10 Points "${bookName}" by ${author}.`;

  const summary = await callGroqAPI(prompt);
  if (!summary) {
    throw new Error("Failed to generate summary");
  }
  return summary;
};


export const fetchBookRating = async (isbn:number): Promise<{}> => {
  const apiUrl = process.env.BOOKS_ENDPOINT!;
  
  try {
    const params = {
      q: `isbn:${isbn}`,
      key: process.env.BOOKS_API_KEY,
    };

    const response = await axios.get(apiUrl, { params });
    console.log(response.data)
    if (response.data.items && response.data.items.length > 0) {
      const item = response.data.items[0];
      const volumeInfo = item.volumeInfo || {};
      const stats = {
        title: volumeInfo?.title,
        authors: volumeInfo?.authors || [],
        publishedDate: volumeInfo?.publishedDate || "",
        pageCount: volumeInfo?.pageCount || 0,
        categories: volumeInfo?.categories || [],
        maturityRating: volumeInfo?.maturityRating || "",
        previewLink: volumeInfo?.previewLink || "",
        country: item.saleInfo?.country || "",
        saleability: item.saleInfo?.saleability || "",
        isEbook: item.saleInfo?.isEbook || false,
        averageRating: volumeInfo?.averageRating || 0,
        ratingsCount: volumeInfo?.ratingsCount || 0,
      }
      return stats;
    }

    return 0;
  } catch (error) {
    console.error("Error fetching book details:", error);
    throw error;
  }
}

interface FeaturedBook {
  title: string;
  authors?: string[];
  description?: string;
  isbn_13?: string;
  categories?: string[];
  imageLinks?: { thumbnail?: string };
}  

export const getFeaturedBooks = async (query: string): Promise<FeaturedBook[]> => {
  try {
    const books = await fetchBooks(query, 1, 10);

    const filteredBooks: FeaturedBook[] = books.map((book): FeaturedBook => ({
      title: book.title,
      authors: book.authors,
      description: book.description,
      isbn_13: book.isbn_13,
      categories: book.categories,
      imageLinks: book.imageLinks,
    }));

    console.log(filteredBooks);
    return filteredBooks;
  } catch (error) {
    console.error("Error fetching featured books:", error);
    throw error;
  }
};
