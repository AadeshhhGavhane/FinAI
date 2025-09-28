# AI Category Suggestion Setup

## 🔒 Security-First Architecture

This implementation keeps all AI logic on the server side for maximum security. The API key is never exposed to the client.

## Quick Setup

1. **Get your Groq API Key**:
   - Go to [https://console.groq.com/keys](https://console.groq.com/keys)
   - Sign up/login and create a new API key
   - Copy the API key

2. **Create Environment File**:
   - In your project root, create a file named `.env.local`
   - Add the following line:
   ```
   GROQ_API_KEY=your_actual_api_key_here
   ```
   - Replace `your_actual_api_key_here` with your actual Groq API key

3. **Restart Development Server**:
   ```bash
   bun dev
   ```

## How It Works

- **Client**: UI sends transaction data to `/api/suggest-category`
- **Server**: AI service processes the request using Groq API
- **Response**: Server returns suggested category to client
- **Security**: API key never leaves the server

## Architecture

```
Client (React) → API Route → AI Service (Server) → Groq API
     ↑                                              ↓
     ←─────────── JSON Response ←───────────────────
```

## File Structure

```
app/
├── api/suggest-category/route.ts    # API endpoint
├── lib/
│   ├── aiCategoryService.ts         # AI service (server-only)
│   └── server-only.ts              # Server-side guard
└── hooks/useAICategory.ts          # Client-side hook
```

## Troubleshooting

- **"GROQ_API_KEY not found"**: Make sure your `.env.local` file exists and has the correct API key
- **No suggestions appearing**: Check the browser console for any error messages
- **API errors**: Verify your Groq API key is valid and has credits
- **Build errors**: Ensure all server-side code is in the `lib/` directory

## Example .env.local file:
```
GROQ_API_KEY=gsk_1234567890abcdef1234567890abcdef12345678
```
