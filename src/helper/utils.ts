import axios from "axios";
import dotenv from "dotenv";
import fetch from "node-fetch";
import fs from "fs";
import * as cheerio from "cheerio";
import { connect } from "puppeteer-real-browser";
import path from "path";
import os from "os";

const libgen = require("libgen");
dotenv.config();

// Helper function to ensure directory exists
function ensureDirectoryExists(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`📁 Created directory: ${dirPath}`);
  }
}

export const callGroqAPI = async (prompt: string): Promise<string> => {
  const apiUrl = process.env.GROQ_ENDPOINT!;
  const apiKey = process.env.GROQ_API_KEY!;
  try {
    const response = await axios.post(
      apiUrl,
      {
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
      }
    );

    // Return the text output
    return response.data.choices[0].message.content;
  } catch (error: any) {
    console.error(
      "Error calling Groq API:",
      error.response?.data || error.message
    );
    throw error;
  }
};
