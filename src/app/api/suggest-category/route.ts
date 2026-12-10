
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: Request) {
  try {
    const { itemName } = await request.json();

    if (!itemName || !itemName.trim()) {
      return Response.json(
        { message: "Item name is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { message: "Gemini API key is missing" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
    });

    const result = await model.generateContent(
      `Suggest one suitable category for this lost and found item: "${itemName}". Choose only one from Personal, Electronics, Accessories, Books, Clothing, Other. Return only the category name.`
    );

    const category = result.response.text().trim();

    return Response.json({ category });
  } catch (error) {
    console.error("Gemini API error:", error);

    return Response.json(
      { message: "Unable to get AI category suggestion" },
      { status: 500 }
    );
  }
}
