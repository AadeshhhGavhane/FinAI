import './server-only';
import Groq from "groq-sdk";
import { z } from "zod";

// Lazy initialization of Groq client
function getGroqClient(apiKey?: string) {
  const key = apiKey || process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error('Groq API key is required. Please configure your profile with a valid API key.');
  }
  return new Groq({ apiKey: key });
}

// Schema for AI category classification response
const categoryClassificationSchema = z.object({
  suggested_type: z.enum(['income', 'expense']),
  suggested_category: z.string(),
  suggested_description: z.string().optional(),
  suggested_color: z.string().optional(),
  suggested_emoji: z.string().optional(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().optional(),
});

// Schema for spoken transaction parsing response
const spokenTransactionSchema = z.object({
  suggested_type: z.enum(['income', 'expense']),
  amount: z.number(),
  title: z.string(),
  suggested_description: z.string().optional(),
  suggested_category: z.string(),
  suggested_color: z.string().optional(),
  suggested_emoji: z.string().optional(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string().optional(),
});

type CategoryClassification = z.infer<typeof categoryClassificationSchema>;

export interface CategorySuggestion {
  suggestedType: 'income' | 'expense';
  suggestedCategory: string;
  suggestedDescription?: string;
  suggestedColor?: string;
  suggestedEmoji?: string;
  confidence: number;
  reasoning?: string;
  // Additional fields for spoken transaction parsing
  amount?: number;
  title?: string;
}

export async function suggestCategory(
  transactionTitle: string,
  transactionAmount: number,
  existingCategories: string[],
  apiKey?: string
): Promise<CategorySuggestion | null> {
  try {
    console.log('AI Category Service - Input:', {
      title: transactionTitle,
      amount: transactionAmount,
      existingCategories
    });

    const groq = getGroqClient(apiKey);
    const response = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "system",
          content: `You are a financial transaction categorization assistant. 
                    Your job is to analyze a transaction title and amount, then suggest:
                    1. Whether it's income or expense
                    2. The most appropriate category
                    3. A helpful description
                    4. A suitable color (hex code like #3b82f6)
                    5. A relevant emoji (unicode like 🏥)
                    
                    Available categories:
                    ${existingCategories.join(', ')}
                    
                    Examples of good category choices:
                    - Toothpaste, soap, shampoo → "Groceries" or "Personal Care" (not "Medical")
                    - Doctor visit, medicine, hospital → "Medical" or "Healthcare"
                    - Food, restaurant, groceries → "Food" or "Groceries"
                    - Bus, taxi, fuel → "Transport"
                    - Salary, stipend, freelance → "Salary" or "Stipend"
                    
                    Rules:
                    1. Choose the BEST category for the transaction - prioritize accuracy over existing categories
                    2. If existing categories fit well, use them; if not, create a more appropriate new category
                    3. For new categories, use SINGLE WORDS ONLY (e.g., "Food", "Stipend", "Family", "Transport", "Healthcare", "Groceries", "Personal Care")
                    4. Be specific and descriptive but concise
                    5. Use title case for category names
                    6. Consider the transaction context and amount
                    7. For medical/health expenses, look for existing categories like "Healthcare", "Medical", "Health" first
                    8. Choose appropriate colors: green for income, red for expenses, blue for medical, orange for food, etc.
                    9. Choose relevant emojis: 🏥 for medical, 🍕 for food, 🚗 for transport, 💰 for income, etc.
                    10. CRITICAL: Category names must be single words or very short phrases (max 2 words)
                    11. IMPORTANT: Don't force existing categories if they don't make sense - create better ones!
                    
                    Respond with a JSON object in this exact format:
                    {
                      "suggested_type": "income" or "expense",
                      "suggested_category": "Category Name",
                      "suggested_description": "Brief description of the transaction",
                      "suggested_color": "#3b82f6",
                      "suggested_emoji": "🏥",
                      "confidence": 0.85,
                      "reasoning": "Why this type and category was chosen"
                    }`,
        },
        {
          role: "user",
          content: `Title: "${transactionTitle}"
                    Amount: ${transactionAmount}
                    
                    Analyze this transaction and suggest the type, category, and description.`,
        },
      ],
      // Remove structured output for now - some models don't support it properly
      temperature: 0.3,
    });

    const rawContent = response.choices[0].message.content || "{}";
    console.log('AI Category Service - Raw Content:', rawContent);
    
    // Try to extract JSON from the response (in case there's extra text)
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : rawContent;
    
    // Parse the JSON content
    let rawResult;
    try {
      rawResult = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.log('Raw content that failed to parse:', rawContent);
      console.log('Extracted JSON string:', jsonString);
      throw new Error('Failed to parse AI response as JSON');
    }
    
    console.log('AI Category Service - Parsed JSON:', rawResult);
    
    // Validate the response has the required fields
    if (!rawResult.suggested_category || typeof rawResult.confidence !== 'number') {
      console.error('Invalid response format:', rawResult);
      
      // Fallback: try to extract data from the raw content
      const typeMatch = rawContent.match(/"suggested_type":\s*"([^"]+)"/);
      const categoryMatch = rawContent.match(/"suggested_category":\s*"([^"]+)"/);
      const colorMatch = rawContent.match(/"suggested_color":\s*"([^"]+)"/);
      const emojiMatch = rawContent.match(/"suggested_emoji":\s*"([^"]+)"/);
      const confidenceMatch = rawContent.match(/"confidence":\s*([0-9.]+)/);
      
      if (categoryMatch) {
        const fallbackResult = {
          suggested_type: typeMatch ? typeMatch[1] : 'expense',
          suggested_category: categoryMatch[1],
          suggested_description: rawResult.suggested_description || '',
          suggested_color: colorMatch ? colorMatch[1] : '#6b7280',
          suggested_emoji: emojiMatch ? emojiMatch[1] : '💰',
          confidence: confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.8,
          reasoning: rawResult.reasoning || 'AI suggestion'
        };
        console.log('Using fallback parsing:', fallbackResult);
        return {
          suggestedType: fallbackResult.suggested_type as 'income' | 'expense',
          suggestedCategory: fallbackResult.suggested_category,
          suggestedDescription: fallbackResult.suggested_description,
          suggestedColor: fallbackResult.suggested_color,
          suggestedEmoji: fallbackResult.suggested_emoji,
          confidence: fallbackResult.confidence,
          reasoning: fallbackResult.reasoning,
        };
      }
      
      throw new Error('AI response missing required fields');
    }
    
    const result = categoryClassificationSchema.parse(rawResult);
    console.log('AI Category Service - Validated Result:', result);

    return {
      suggestedType: result.suggested_type,
      suggestedCategory: result.suggested_category,
      suggestedDescription: result.suggested_description,
      suggestedColor: result.suggested_color,
      suggestedEmoji: result.suggested_emoji,
      confidence: result.confidence,
      reasoning: result.reasoning,
    };
  } catch (error) {
    console.error('Error suggesting category:', error);
    return null;
  }
}

export async function parseSpokenTransaction(
  spokenText: string,
  existingCategories: string[],
  apiKey?: string
): Promise<CategorySuggestion | null> {
  try {
    console.log('AI Parse Spoken Transaction - Input:', {
      spokenText,
      existingCategories
    });

    const groq = getGroqClient(apiKey);
    const response = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "system",
          content: `You are a financial transaction parser. 
                    Your job is to parse spoken text about financial transactions and extract:
                    1. Transaction type (income or expense)
                    2. Amount (extract the number)
                    3. Title (create a concise title)
                    4. Description (expand on what was said)
                    5. Category (suggest appropriate category)
                    6. Color and emoji for the category
                    
                    Available categories:
                    ${existingCategories.join(', ')}
                    
                    Examples:
                    - "I spent 200rs on burger today" → expense, 200, "Burger", "Food expense", "Food", "#f59e0b", "🍔"
                    - "my father sent me 100rs" → income, 100, "Father Transfer", "Money received from father", "Family", "#10b981", "👨‍👧"
                    - "bought groceries for 500" → expense, 500, "Groceries", "Grocery shopping", "Food", "#f59e0b", "🛒"
                    - "received stipend of 12000" → income, 12000, "Stipend", "Received stipend payment", "Stipend", "#10b981", "💰"
                    - "spent 10 rupees on Colgate toothpaste" → expense, 10, "Toothpaste", "Spent money on Colgate toothpaste", "Groceries", "#f59e0b", "🛒"
                    
                    Rules:
                    1. Extract the exact amount mentioned
                    2. Create a clear, concise title
                    3. Generate a helpful description
                    4. Choose the BEST category for the transaction - prioritize accuracy over existing categories
                    5. If existing categories don't fit well, create a new, more appropriate category
                    6. Use SINGLE WORDS ONLY (e.g., "Food", "Stipend", "Family", "Transport", "Groceries", "Personal Care")
                    7. Use relevant colors and emojis
                    8. Be accurate to what was spoken
                    9. CRITICAL: Category names must be single words or very short phrases (max 2 words)
                    10. IMPORTANT: Don't force existing categories if they don't make sense - create better ones!
                    
                    Respond with a JSON object in this exact format:
                    {
                      "suggested_type": "income" or "expense",
                      "amount": 500,
                      "title": "McDonald's",
                      "suggested_description": "Description of the transaction",
                      "suggested_category": "Category Name",
                      "suggested_color": "#3b82f6",
                      "suggested_emoji": "🏥",
                      "confidence": 0.85,
                      "reasoning": "Why this was parsed this way"
                    }`,
        },
        {
          role: "user",
          content: `Parse this spoken transaction: "${spokenText}"`,
        },
      ],
      temperature: 0.3,
    });

    const rawContent = response.choices[0].message.content || "{}";
    console.log('AI Parse Spoken Transaction - Raw Content:', rawContent);
    
    // Try to extract JSON from the response
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : rawContent;
    
    // Parse the JSON content
    let rawResult;
    try {
      rawResult = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.log('Raw content that failed to parse:', rawContent);
      throw new Error('Failed to parse AI response as JSON');
    }
    
    console.log('AI Parse Spoken Transaction - Parsed JSON:', rawResult);
    
    // Validate the response has the required fields
    if (!rawResult.suggested_category || typeof rawResult.confidence !== 'number' || !rawResult.amount || !rawResult.title) {
      console.error('Invalid response format:', rawResult);
      
      // Fallback: try to extract data from the raw content
      const typeMatch = rawContent.match(/"suggested_type":\s*"([^"]+)"/);
      const amountMatch = rawContent.match(/"amount":\s*([0-9.]+)/);
      const titleMatch = rawContent.match(/"title":\s*"([^"]+)"/);
      const categoryMatch = rawContent.match(/"suggested_category":\s*"([^"]+)"/);
      const colorMatch = rawContent.match(/"suggested_color":\s*"([^"]+)"/);
      const emojiMatch = rawContent.match(/"suggested_emoji":\s*"([^"]+)"/);
      const confidenceMatch = rawContent.match(/"confidence":\s*([0-9.]+)/);
      
      if (categoryMatch && amountMatch && titleMatch) {
        const fallbackResult = {
          suggested_type: typeMatch ? typeMatch[1] : 'expense',
          amount: parseFloat(amountMatch[1]),
          title: titleMatch[1],
          suggested_category: categoryMatch[1],
          suggested_description: rawResult.suggested_description || '',
          suggested_color: colorMatch ? colorMatch[1] : '#6b7280',
          suggested_emoji: emojiMatch ? emojiMatch[1] : '💰',
          confidence: confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.8,
          reasoning: rawResult.reasoning || 'AI suggestion'
        };
        console.log('Using fallback parsing:', fallbackResult);
        return {
          suggestedType: fallbackResult.suggested_type as 'income' | 'expense',
          amount: fallbackResult.amount,
          title: fallbackResult.title,
          suggestedCategory: fallbackResult.suggested_category,
          suggestedDescription: fallbackResult.suggested_description,
          suggestedColor: fallbackResult.suggested_color,
          suggestedEmoji: fallbackResult.suggested_emoji,
          confidence: fallbackResult.confidence,
          reasoning: fallbackResult.reasoning,
        };
      }
      
      throw new Error('AI response missing required fields');
    }
    
    const result = spokenTransactionSchema.parse(rawResult);
    console.log('AI Parse Spoken Transaction - Validated Result:', result);

    return {
      suggestedType: result.suggested_type,
      amount: result.amount,
      title: result.title,
      suggestedCategory: result.suggested_category,
      suggestedDescription: result.suggested_description,
      suggestedColor: result.suggested_color,
      suggestedEmoji: result.suggested_emoji,
      confidence: result.confidence,
      reasoning: result.reasoning,
    };
  } catch (error) {
    console.error('Error parsing spoken transaction:', error);
    return null;
  }
}

export async function suggestMultipleCategories(
  transactionTitle: string,
  transactionDescription: string | undefined,
  transactionType: 'income' | 'expense',
  existingCategories: string[],
  maxSuggestions: number = 3
): Promise<CategorySuggestion[]> {
  try {
    const groq = getGroqClient();
    const response = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "system",
          content: `You are a financial transaction categorization assistant. 
                    Your job is to suggest multiple appropriate categories for a financial transaction.
                    
                    Available categories for ${transactionType} transactions:
                    ${existingCategories.join(', ')}
                    
                    Rules:
                    1. Suggest up to ${maxSuggestions} categories in order of relevance
                    2. If existing categories fit, prioritize them
                    3. If no existing categories fit well, suggest new, concise category names (2-3 words max)
                    4. Be specific and descriptive
                    5. Use title case for category names
                    6. Consider the transaction type (income vs expense)
                    
                    Output JSON with an array of category suggestions.`,
        },
        {
          role: "user",
          content: `Transaction Type: ${transactionType}
                    Title: "${transactionTitle}"
                    Description: "${transactionDescription || 'No description provided'}"
                    
                    Suggest up to ${maxSuggestions} appropriate categories for this transaction.`,
        },
      ],
      temperature: 0.3,
    });

    const content = response.choices[0].message.content || "[]";
    const suggestions = JSON.parse(content);
    
    if (Array.isArray(suggestions)) {
      return suggestions.map((suggestion: any) => ({
        suggestedType: suggestion.suggested_type || transactionType,
        suggestedCategory: suggestion.suggested_category || suggestion.category || suggestion,
        confidence: suggestion.confidence || 0.8,
        reasoning: suggestion.reasoning,
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Error suggesting multiple categories:', error);
    return [];
  }
}

export interface CategoryColorEmojiSuggestion {
  suggestedColor: string;
  suggestedEmoji: string;
  confidence: number;
  reasoning?: string;
}

export async function suggestCategoryColorAndEmoji(
  categoryName: string,
  categoryType: 'income' | 'expense',
  existingCategories: Array<{ name: string; color: string; emoji?: string }>
): Promise<CategoryColorEmojiSuggestion | null> {
  try {
    console.log('AI Category Color/Emoji Service - Input:', {
      categoryName,
      categoryType,
      existingCategories
    });

    const groq = getGroqClient();
    const response = await groq.chat.completions.create({
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      messages: [
        {
          role: "system",
          content: `You are a category design assistant for financial apps. 
                    Your job is to suggest a unique color and emoji for a new category that won't conflict with existing ones.
                    
                    Existing ${categoryType} categories:
                    ${existingCategories.map(cat => `- ${cat.name}: ${cat.emoji || 'no emoji'} (${cat.color})`).join('\n')}
                    
                    Rules:
                    1. Choose a color that's visually distinct from existing categories
                    2. Choose an emoji that's relevant to the category name
                    3. For income categories: prefer green tones, money-related emojis
                    4. For expense categories: prefer red/orange/blue tones, relevant emojis
                    5. Avoid colors that are too similar to existing ones
                    6. Use standard hex color codes (e.g., #3b82f6)
                    7. Use standard unicode emojis (e.g., 🏥, 🍕, 🚗)
                    8. Be creative but appropriate
                    9. Category names should be single words or very short phrases (max 2 words)
                    
                    Color guidelines:
                    - Green: #10b981, #059669, #047857 (for income)
                    - Red: #ef4444, #dc2626, #b91c1c (for expenses)
                    - Blue: #3b82f6, #2563eb, #1d4ed8 (for general)
                    - Orange: #f59e0b, #d97706, #b45309 (for food/entertainment)
                    - Purple: #8b5cf6, #7c3aed, #6d28d9 (for luxury)
                    - Yellow: #eab308, #ca8a04, #a16207 (for utilities)
                    - Pink: #ec4899, #db2777, #be185d (for personal)
                    - Gray: #6b7280, #4b5563, #374151 (for miscellaneous)
                    
                    Respond with a JSON object in this exact format:
                    {
                      "suggested_color": "#3b82f6",
                      "suggested_emoji": "🏥",
                      "confidence": 0.85,
                      "reasoning": "Why this color and emoji were chosen"
                    }`,
        },
        {
          role: "user",
          content: `Suggest a unique color and emoji for the "${categoryName}" ${categoryType} category.`,
        },
      ],
      temperature: 0.3,
    });

    const rawContent = response.choices[0].message.content || "{}";
    console.log('AI Category Color/Emoji Service - Raw Content:', rawContent);
    
    // Try to extract JSON from the response
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : rawContent;
    
    // Parse the JSON content
    let rawResult;
    try {
      rawResult = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.log('Raw content that failed to parse:', rawContent);
      throw new Error('Failed to parse AI response as JSON');
    }
    
    console.log('AI Category Color/Emoji Service - Parsed JSON:', rawResult);
    
    // Validate the response has the required fields
    if (!rawResult.suggested_color || !rawResult.suggested_emoji || typeof rawResult.confidence !== 'number') {
      console.error('Invalid response format:', rawResult);
      
      // Fallback: try to extract data from the raw content
      const colorMatch = rawContent.match(/"suggested_color":\s*"([^"]+)"/);
      const emojiMatch = rawContent.match(/"suggested_emoji":\s*"([^"]+)"/);
      const confidenceMatch = rawContent.match(/"confidence":\s*([0-9.]+)/);
      
      if (colorMatch && emojiMatch) {
        const fallbackResult = {
          suggested_color: colorMatch[1],
          suggested_emoji: emojiMatch[1],
          confidence: confidenceMatch ? parseFloat(confidenceMatch[1]) : 0.8,
          reasoning: rawResult.reasoning || 'AI suggestion'
        };
        console.log('Using fallback parsing:', fallbackResult);
        return {
          suggestedColor: fallbackResult.suggested_color,
          suggestedEmoji: fallbackResult.suggested_emoji,
          confidence: fallbackResult.confidence,
          reasoning: fallbackResult.reasoning,
        };
      }
      
      throw new Error('AI response missing required fields');
    }
    
    console.log('AI Category Color/Emoji Service - Validated Result:', rawResult);

    return {
      suggestedColor: rawResult.suggested_color,
      suggestedEmoji: rawResult.suggested_emoji,
      confidence: rawResult.confidence,
      reasoning: rawResult.reasoning,
    };
  } catch (error) {
    console.error('Error suggesting category color and emoji:', error);
    return null;
  }
}
