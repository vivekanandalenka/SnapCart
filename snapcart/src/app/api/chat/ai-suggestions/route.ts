
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message, role } = await req.json();

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "Message is required",
        },
        { status: 400 }
      );
    }

    if (!role) {
      return NextResponse.json(
        {
          success: false,
          message: "Role is required",
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message: "Gemini API key is missing",
        },
        { status: 500 }
      );
    }

    let roleInstruction = "";

    if (role === "user") {
      roleInstruction = `
You are helping a customer in a grocery delivery app.

Generate 3 short messages the customer can send
to the delivery boy.
`;
    } else if (role === "delivery_boy") {
      roleInstruction = `
You are helping a delivery boy in a grocery delivery app.

Generate 3 polite and natural replies that the delivery boy
can send to the customer.
`;
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role",
        },
        { status: 400 }
      );
    }

    const prompt = `
${roleInstruction}

The latest message in the chat is:
"${message}"

Generate exactly 3 short, useful, natural chat suggestions.

Rules:
- Each suggestion should be a complete short message.
- Keep the language simple and polite.
- Do not add numbering.
- Return only the suggestions.
- Separate each suggestion with a comma.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 200,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);

      return NextResponse.json(
        {
          success: false,
          message: "Gemini API request failed",
          error: data,
        },
        { status: response.status }
      );
    }

    const replyText =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    const suggestions = replyText
      .split("\n")
      .map((item: string) =>
        item
          .replace(/^\d+[\.\)]\s*/, "")
          .replace(/^[-*]\s*/, "")
          .trim()
      )
      .filter(Boolean)
      .flatMap((item: string) => item.split(","))
      .map((item: string) => item.trim())
      .filter(Boolean)
      .slice(0, 3);

    return NextResponse.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    console.error("AI suggestions error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
