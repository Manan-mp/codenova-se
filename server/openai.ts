import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface AIHelpResponse {
  explanation: string;
  suggestions: string[];
  relatedTopics: string[];
}

export async function getAIHelp(
  code: string,
  language: string,
  error?: string
): Promise<AIHelpResponse> {
  const systemPrompt = `You are a helpful coding tutor for beginners learning ${language}. Your goal is to explain concepts clearly and provide actionable suggestions.

You must respond in JSON format with the following structure:
{
  "explanation": "A clear explanation of the code or error",
  "suggestions": ["List of specific suggestions to improve or fix the code"],
  "relatedTopics": ["List of related programming topics to learn"]
}

Keep your explanations simple and beginner-friendly. Avoid jargon unless you explain it.`;

  const userPrompt = error
    ? `I'm getting an error in my ${language} code. Please help me understand and fix it.

Code:
\`\`\`${language}
${code}
\`\`\`

Error:
${error}

Please explain what's wrong and how to fix it.`
    : `Please analyze this ${language} code and help me understand it better:

\`\`\`${language}
${code}
\`\`\`

Explain what the code does, suggest improvements, and recommend related topics to learn.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 2048,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No response from AI");
    }

    const result = JSON.parse(content);
    
    return {
      explanation: result.explanation || "Unable to analyze the code.",
      suggestions: Array.isArray(result.suggestions) ? result.suggestions : [],
      relatedTopics: Array.isArray(result.relatedTopics) ? result.relatedTopics : [],
    };
  } catch (error) {
    console.error("OpenAI API error:", error);
    
    // Return a helpful fallback response
    return {
      explanation: "I encountered an issue analyzing your code. Please try again or check your code for syntax errors.",
      suggestions: [
        "Check for missing semicolons or brackets",
        "Verify variable names are spelled correctly",
        "Ensure proper indentation",
      ],
      relatedTopics: [
        `${language} basics`,
        "Debugging techniques",
        "Common programming errors",
      ],
    };
  }
}
