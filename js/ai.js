import { getHFKey } from './config.js';

// --- 1. PDF EXTRACTION ---
export async function extractTextFromPDF(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";
        for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            fullText += textContent.items.map(item => item.str).join(" ") + " ";
        }
        return fullText || "Demo content loaded.";
    } catch (e) {
        console.warn("PDF Read Error (using demo text):", e);
        return "Demo content loaded.";
    }
}

// --- 2. THE SILENT AI BRAIN (PYTHON PROXY VERSION) ---
async function callHuggingFace(prompt) {
    const API_KEY = getHFKey();
    if (!API_KEY) throw new Error("API Key Missing. Please set your OpenRouter API key in settings.");

    // We send the request to our OWN local server (/generate)
    // The Python server then forwards it to OpenRouter.
    // This solves 100% of CORS and Network Errors.
    const url = "/generate";

    let response;
    try {
        response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: prompt,
                apiKey: API_KEY
            })
        });
    } catch (networkError) {
        throw new Error("Network error: Make sure the Python server is running on port 8080. Run: python3 server.py");
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}: ${response.statusText}` }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const data = await response.json();

    // Error Handling
    if (data.error) {
        let msg = data.error;
        if (typeof data.error === 'object' && data.error.message) {
            msg = data.error.message;
        }
        if (typeof msg === 'string' && msg.includes("loading")) {
            throw new Error("Model is loading. Try again in 20s.");
        }
        if (typeof msg === 'string' && (msg.includes("401") || msg.includes("unauthorized"))) {
            throw new Error("Invalid API Key. Please check your OpenRouter API key in settings.");
        }
        throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }

    // Parsing response: OpenRouter returns OpenAI-compatible JSON
    // { "choices": [ { "message": { "content": "..." } } ] }
    let text = "";
    if (data.choices && data.choices[0] && data.choices[0].message) {
        text = data.choices[0].message.content;
    } else if (data.choices && data.choices[0] && data.choices[0].text) {
        text = data.choices[0].text;
    } else if (data[0] && data[0].generated_text) {
        text = data[0].generated_text;
    }

    if (!text) {
        console.error("Unexpected API response structure:", data);
        throw new Error("Unexpected response format from AI. Please try again.");
    }

    // Clean up markdown code blocks if present
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    // Find the first '{' and last '}' to ensure valid JSON extraction
    const firstOpen = text.indexOf('{');
    const lastClose = text.lastIndexOf('}');
    if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
        text = text.substring(firstOpen, lastClose + 1);
    } else {
        // If no JSON found, try to extract from the text
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            text = jsonMatch[0];
        } else {
            throw new Error("AI did not return valid JSON. Response: " + text.substring(0, 200));
        }
    }

    try {
        return JSON.parse(text);
    } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        console.error("Text that failed to parse:", text);
        throw new Error("Failed to parse AI response as JSON. The AI may have returned invalid format.");
    }
}

// --- 3. QUIZ GENERATOR (With Silent Fallback) ---
export async function generateQuizAI(text, difficulty = "Medium", numQuestions = 5) {
    // Handle demo trigger
    if (text === "DEMO_TRIGGER" || text.length < 10) {
        text = "Computer Science fundamentals including programming concepts, data structures, algorithms, and software engineering principles.";
    }

    let countInstruction = `${numQuestions} multiple choice questions`;
    if (numQuestions === 'Auto') {
        countInstruction = "between 5 to 15 multiple choice questions depending on the content depth";
    }

    const prompt = `[INST] You are an expert teacher. Generate a valid JSON object containing ${countInstruction} based on the text below.
    The JSON structure MUST be exactly:
    { 
      "title": "Quiz Topic", 
      "questions": [ 
        { 
          "q": "Question text here?", 
          "options": ["Option A", "Option B", "Option C", "Option D"], 
          "answer": "Correct Option Text (must match exactly one of the options)", 
          "explanation": "Brief explanation of why this is correct" 
        } 
      ] 
    }
    
    IMPORTANT RULES:
    - DIFFICULTY LEVEL: ${difficulty}
    - Each question must have exactly 4 options
    - The "answer" field must match EXACTLY one of the options (case-sensitive)
    - Make questions clear and educational
    - CONTEXT: ${text.substring(0, 4000)}
    
    Only return the JSON object. Do not add any explanation, markdown, or text before or after the JSON.
    [/INST]`;

    try {
        const result = await callHuggingFace(prompt);
        
        // Validate the result structure
        if (!result.questions || !Array.isArray(result.questions) || result.questions.length === 0) {
            throw new Error("AI returned invalid quiz structure. No questions found.");
        }

        // Ensure each question has required fields
        result.questions = result.questions.map((q, idx) => {
            if (!q.q && !q.question) {
                throw new Error(`Question ${idx + 1} is missing question text`);
            }
            if (!q.options || !Array.isArray(q.options) || q.options.length < 2) {
                throw new Error(`Question ${idx + 1} is missing valid options`);
            }
            if (!q.answer) {
                throw new Error(`Question ${idx + 1} is missing the correct answer`);
            }
            
            return {
                q: q.q || q.question,
                options: q.options,
                answer: q.answer,
                explanation: q.explanation || "No explanation provided"
            };
        });

        // Ensure title exists
        if (!result.title) {
            result.title = "AI Generated Quiz";
        }

        return result;
    } catch (err) {
        console.error("AI Generation Failed:", err);
        throw err; // Re-throw so UI knows it failed!
    }
}

// --- 4. FLASHCARD GENERATOR (With Silent Fallback) ---
export async function generateFlashcardsAI(text) {
    const prompt = `[INST] Generate a valid JSON object containing 6-10 flashcards based on the text below.
    JSON Structure MUST be:
    { 
      "flashcards": [ 
        { "front": "Term or Question", "back": "Definition or Answer" } 
      ] 
    }
    
    CONTEXT: ${text.substring(0, 3000)}
    
    Only return the JSON object. Do not add any explanation before or after.
    [/INST]`;

    try {
        const result = await callHuggingFace(prompt);
        
        // Ensure the result has the correct structure
        if (!result.flashcards || !Array.isArray(result.flashcards)) {
            // Try alternative structure
            if (Array.isArray(result)) {
                return { flashcards: result };
            }
            throw new Error("Invalid flashcard structure from AI");
        }
        
        return result;
    } catch (error) {
        console.error("AI Flashcard Generation Failed:", error);
        throw error;
    }
}

// --- 5. AI CHAT COMPLETION (Like ChatGPT/Gemini) ---
export async function chatWithAI(userMessage, conversationHistory = [], contextText = "") {
    const API_KEY = getHFKey();
    if (!API_KEY) throw new Error("API Key Missing. Please set your OpenRouter API key in settings.");

    // Build system prompt with context
    let systemPrompt = "You are an AI tutor and assistant. Provide helpful, educational, and detailed explanations. Format your responses clearly with proper paragraphs. If asked about topics, provide accurate information and cite sources when possible.";
    
    if (contextText && contextText.length > 0) {
        systemPrompt = `You are an AI tutor and assistant. You have access to the following study material that the user uploaded:

${contextText.substring(0, 3000)}

Use this context to answer questions accurately. If the question is about something not in the context, use your general knowledge but mention that it's not in the uploaded material. Always provide helpful, educational, and detailed explanations. Format your responses clearly with proper paragraphs.`;
    }

    // Build conversation context for Mistral format
    let conversationContext = "";
    if (conversationHistory.length > 0) {
        conversationContext = conversationHistory.map(msg => {
            if (msg.role === "user") {
                return `[USER] ${msg.content}`;
            } else {
                return `[ASSISTANT] ${msg.content}`;
            }
        }).join("\n\n") + "\n\n";
    }

    // Create the full prompt in Mistral format
    const prompt = `[INST] ${systemPrompt}

${conversationContext}[USER] ${userMessage} [/INST]`;

    try {
        const url = "/generate";
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: prompt,
                apiKey: API_KEY
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
            throw new Error(errorData.error || `Server error: ${response.status}`);
        }

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message || data.error);
        }

        // Extract response text
        let text = "";
        if (data.choices && data.choices[0] && data.choices[0].message) {
            text = data.choices[0].message.content;
        } else if (data.choices && data.choices[0] && data.choices[0].text) {
            text = data.choices[0].text;
        }

        if (!text) {
            throw new Error("No response from AI");
        }

        // Clean up the response (remove any [ASSISTANT] tags)
        text = text.replace(/\[ASSISTANT\]/g, '').trim();

        return text;
    } catch (error) {
        console.error("Chat AI Error:", error);
        throw error;
    }
}

// --- 6. GET DETAILED ANALYSIS WITH SOURCES ---
export async function getDetailedAnalysis(question, userAnswer, correctAnswer, explanation, topic) {
    const API_KEY = getHFKey();
    if (!API_KEY) throw new Error("API Key Missing");

    const prompt = `[INST] You are an educational AI assistant. Provide a detailed analysis for a quiz question.

QUESTION: ${question}
USER'S ANSWER: ${userAnswer}
CORRECT ANSWER: ${correctAnswer}
BRIEF EXPLANATION: ${explanation}
TOPIC: ${topic}

Provide a comprehensive analysis in the following JSON format:
{
  "detailedExplanation": "A detailed 2-3 paragraph explanation of why the correct answer is correct and why other options might be wrong",
  "keyConcepts": ["concept1", "concept2", "concept3"],
  "relatedTopics": ["topic1", "topic2"],
  "sources": [
    {
      "title": "Wikipedia - Topic Name",
      "url": "https://en.wikipedia.org/wiki/topic_name",
      "description": "Brief description of what this source covers"
    }
  ],
  "studyTips": ["tip1", "tip2", "tip3"],
  "commonMistakes": "Explanation of common mistakes students make with this topic"
}

Make the sources realistic Wikipedia URLs based on the topic. Only return the JSON object, no other text.
[/INST]`;

    try {
        const result = await callHuggingFace(prompt);
        return result;
    } catch (error) {
        console.error("Analysis generation failed:", error);
        // Return a fallback structure
        return {
            detailedExplanation: explanation || "No detailed explanation available.",
            keyConcepts: [topic],
            relatedTopics: [],
            sources: [{
                title: `Wikipedia - ${topic}`,
                url: `https://en.wikipedia.org/wiki/${topic.replace(/\s+/g, '_')}`,
                description: `Learn more about ${topic} on Wikipedia`
            }],
            studyTips: ["Review the concept", "Practice similar problems", "Understand the fundamentals"],
            commonMistakes: "Common mistakes include not understanding the core concept."
        };
    }
}