import axios from "axios";
import * as cheerio from "cheerio";

interface LearningResource {
  title: string;
  description: string;
  url: string;
  source: string;
  type: "tutorial" | "documentation" | "example";
}

const MDN_BASE_URL = "https://developer.mozilla.org";
const GFG_BASE_URL = "https://www.geeksforgeeks.org";

async function searchMDN(query: string): Promise<LearningResource[]> {
  try {
    const searchUrl = `${MDN_BASE_URL}/api/v1/search?q=${encodeURIComponent(query)}&locale=en-US`;
    const response = await axios.get(searchUrl, {
      timeout: 5000,
      headers: {
        "User-Agent": "CodeNova/1.0 (Educational IDE)",
      },
    });

    const documents = response.data?.documents || [];
    
    return documents.slice(0, 3).map((doc: any) => ({
      title: doc.title || "MDN Documentation",
      description: doc.summary || doc.excerpt || "Web development documentation from MDN.",
      url: `${MDN_BASE_URL}${doc.mdn_url}`,
      source: "MDN",
      type: "documentation" as const,
    }));
  } catch (error) {
    console.error("MDN search error:", error);
    return [];
  }
}

async function searchGeeksforGeeks(query: string): Promise<LearningResource[]> {
  try {
    // GFG doesn't have a public API, so we'll create curated results based on common topics
    const formattedQuery = query.toLowerCase().replace(/\s+/g, "-");
    
    // Common programming topics mapping
    const topicMappings: Record<string, { title: string; description: string; path: string }[]> = {
      "python": [
        { title: "Python Programming Language", description: "Complete guide to Python programming with examples and tutorials.", path: "/python-programming-language/" },
        { title: "Python Tutorial", description: "Learn Python from basics to advanced concepts.", path: "/python-tutorial/" },
      ],
      "javascript": [
        { title: "JavaScript Tutorial", description: "Learn JavaScript from scratch with examples and exercises.", path: "/javascript-tutorial/" },
        { title: "JavaScript Basics", description: "Core JavaScript concepts explained with code examples.", path: "/javascript/" },
      ],
      "loop": [
        { title: "Loops in Programming", description: "Understanding for, while, and do-while loops with examples.", path: "/loops-in-c-and-cpp/" },
      ],
      "array": [
        { title: "Arrays in Programming", description: "Complete guide to arrays with operations and examples.", path: "/array-data-structure/" },
      ],
      "function": [
        { title: "Functions in Programming", description: "Learn about functions, parameters, and return values.", path: "/functions-in-c/" },
      ],
      "string": [
        { title: "String Manipulation", description: "Working with strings in various programming languages.", path: "/string-data-structure/" },
      ],
      "class": [
        { title: "Object-Oriented Programming", description: "Classes, objects, inheritance, and polymorphism explained.", path: "/object-oriented-programming-oops/" },
      ],
      "error": [
        { title: "Error Handling", description: "Best practices for handling errors and exceptions.", path: "/exception-handling-c-plus-plus/" },
      ],
      "debug": [
        { title: "Debugging Techniques", description: "Tips and tricks for debugging your code effectively.", path: "/debugging-in-programming/" },
      ],
    };

    // Find matching topics
    const results: LearningResource[] = [];
    const queryLower = query.toLowerCase();
    
    for (const [key, resources] of Object.entries(topicMappings)) {
      if (queryLower.includes(key)) {
        resources.forEach(resource => {
          results.push({
            title: resource.title,
            description: resource.description,
            url: `${GFG_BASE_URL}${resource.path}`,
            source: "GeeksforGeeks",
            type: "tutorial",
          });
        });
      }
    }

    // If no matches, provide general programming resource
    if (results.length === 0) {
      results.push({
        title: `Learn about ${query}`,
        description: `Explore ${query} tutorials and examples on GeeksforGeeks.`,
        url: `${GFG_BASE_URL}/tag/${formattedQuery}/`,
        source: "GeeksforGeeks",
        type: "tutorial",
      });
    }

    return results.slice(0, 3);
  } catch (error) {
    console.error("GFG search error:", error);
    return [];
  }
}

function generateStackOverflowLinks(query: string, language: string): LearningResource[] {
  const formattedQuery = encodeURIComponent(`${query} ${language}`);
  
  return [{
    title: `Stack Overflow: ${query}`,
    description: `Find community answers and discussions about ${query} in ${language}.`,
    url: `https://stackoverflow.com/search?q=${formattedQuery}`,
    source: "StackOverflow",
    type: "example",
  }];
}

export async function scrapeResources(
  query: string,
  language: string = "javascript"
): Promise<LearningResource[]> {
  try {
    // Fetch from multiple sources in parallel
    const [mdnResults, gfgResults] = await Promise.all([
      searchMDN(query),
      searchGeeksforGeeks(query),
    ]);

    // Add Stack Overflow links
    const soResults = generateStackOverflowLinks(query, language);

    // Combine and deduplicate results
    const allResults = [...mdnResults, ...gfgResults, ...soResults];
    
    // Remove duplicates based on URL
    const uniqueResults = allResults.filter(
      (resource, index, self) =>
        index === self.findIndex((r) => r.url === resource.url)
    );

    return uniqueResults.slice(0, 8);
  } catch (error) {
    console.error("Error scraping resources:", error);
    
    // Return fallback resources
    return [
      {
        title: "MDN Web Docs",
        description: "The Mozilla Developer Network provides comprehensive web development documentation.",
        url: "https://developer.mozilla.org",
        source: "MDN",
        type: "documentation",
      },
      {
        title: "GeeksforGeeks",
        description: "A computer science portal with programming tutorials and examples.",
        url: "https://www.geeksforgeeks.org",
        source: "GeeksforGeeks",
        type: "tutorial",
      },
      {
        title: "Stack Overflow",
        description: "A community-driven Q&A platform for programmers.",
        url: `https://stackoverflow.com/search?q=${encodeURIComponent(query)}`,
        source: "StackOverflow",
        type: "example",
      },
    ];
  }
}
