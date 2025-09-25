import axios from 'axios';

// This function will be deployed as a serverless function by Vercel/Netlify
export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { messages, threadId } = req.body;
  // We now read the API key from environment variables on the server
  const VITE_WEATHER_API_KEY = process.env.VITE_WEATHER_API_KEY;
  const VITE_WEATHER_API_URL = process.env.VITE_WEATHER_API_URL;

  if (!messages || !threadId) {
    return res.status(400).json({ message: 'Missing messages or threadId' });
  }
  if (!VITE_WEATHER_API_KEY || !VITE_WEATHER_API_URL) {
    return res.status(500).json({ message: 'Server configuration error: Missing API credentials.' });
  }

  try {
    const response = await axios.post(
      `${VITE_WEATHER_API_URL}/api/agents/weatherAgent/stream`,
      {
        messages,
        runId: "weatherAgent",
        maxRetries: 2,
        maxSteps: 5,
        temperature: 0.5,
        topP: 1,
        runtimeContext: {},
        threadId,
        resourceId: "weatherAgent",
      },
      {
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json',
          'x-mastra-dev-playground': 'true',
          // The secret API key is securely added here on the server
          'Authorization': `Bearer ${VITE_WEATHER_API_KEY}`,
        },
        responseType: 'stream',
      }
    );

    // Stream the response back to the client
    res.setHeader('Content-Type', 'text/event-stream');
    response.data.pipe(res);

  } catch (error) {
    console.error('API Function Error:', error.message);
    res.status(500).json({ message: 'An error occurred while communicating with the weather API.' });
  }
}