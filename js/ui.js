// --- GLOBAL VARIABLES (PASTE AT VERY TOP OF FILE) ---
var currentQuiz = {};
var qIndex = 0;
var userAnswers = []; // Add this with your other variables
var score = 0;
var flashcards = [];
var flashcards = [];
var fcIndex = 0;
var currentDifficulty = "Medium";
var currentQuestionCount = 5; // Default to 5 questions
var chatHistory = []; // Store conversation history for AI Guru
import { generateQuizAI, extractTextFromPDF, generateFlashcardsAI, chatWithAI, getDetailedAnalysis } from './ai.js';
import { getHFKey, setHFKey, hasApiKey } from './config.js';

// --- ROUTER (Switch Views) ---
window.router = (viewName) => {
    // 1. Hide all sections with fade out
    document.querySelectorAll('section[id^="view-"]').forEach(el => {
        if (!el.classList.contains('hidden')) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(10px)';
            setTimeout(() => {
                el.classList.add('hidden');
            }, 200);
        }
    });

    // 2. Show target section with fade in
    const target = document.getElementById(`view-${viewName}`);
    if (target) {
        target.classList.remove('hidden');
        // Force reflow
        target.offsetHeight;
        target.style.opacity = '0';
        target.style.transform = 'translateY(10px)';
        target.style.transition = 'opacity 0.3s ease-out, transform 0.3s ease-out';
        
        setTimeout(() => {
            target.style.opacity = '1';
            target.style.transform = 'translateY(0)';
        }, 50);
    } else {
        console.error(`View "view-${viewName}" not found!`);
        return;
    }

    // 3. Update Sidebar Active State
    document.querySelectorAll('.nav-btn').forEach(btn => {
        if (btn.dataset.target === viewName) {
            btn.classList.remove('text-gray-400', 'bg-transparent');
            btn.classList.add('text-white', 'bg-white/10');
        } else {
            btn.classList.add('text-gray-400');
            btn.classList.remove('text-white', 'bg-white/10');
        }
    });

    // 4. Special handling for specific views
    if (viewName === 'dashboard') {
        setTimeout(initChart, 300);
    }
};

// --- PDF UPLOAD LOGIC ---
// We attach contextText to window so flashcards can see it too
window.contextText = "";
const fileInput = document.getElementById('pdf-upload');

// Store original drop zone content for reset
const originalDropZoneContent = `
    <input type="file" id="pdf-upload" accept="application/pdf"
        class="absolute inset-0 opacity-0 cursor-pointer z-10">
    <div
        class="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition">
        <ion-icon name="cloud-upload" class="text-xl text-purple-400"></ion-icon>
    </div>
    <p class="text-sm font-medium text-white">Click to upload PDF</p>
    <p class="text-xs text-gray-500 mt-1">Max 5MB • Text based PDFs</p>
`;

// Function to clear uploaded file
window.clearUploadedFile = () => {
    const zone = document.getElementById('drop-zone');
    const input = document.getElementById('pdf-upload');
    
    // Clear the file input
    if (input) {
        input.value = '';
    }
    
    // Clear context text
    window.contextText = "";
    
    // Reset drop zone to original state
    if (zone) {
        zone.innerHTML = originalDropZoneContent;
        
        // Ensure drop zone has proper classes
        zone.classList.remove('hover:bg-white/5');
        zone.classList.add('hover:bg-white/5', 'group', 'cursor-pointer');
        
        // Re-attach event listener to the new input
        const newInput = document.getElementById('pdf-upload');
        if (newInput) {
            newInput.addEventListener('change', handleFileUpload);
        }
    }
    
    // Update AI Guru welcome message if chat is open
    const welcomeMsg = document.getElementById('welcome-message');
    if (welcomeMsg) {
        const msgDiv = welcomeMsg.querySelector('.bg-white\\/10');
        if (msgDiv) {
            msgDiv.innerHTML = "Hi! I'm your AI Guru. Ask me anything! I can help explain concepts, answer questions, and provide detailed information. 🤖";
        }
    }
    
    // Show a brief confirmation
    const zoneElement = document.getElementById('drop-zone');
    if (zoneElement) {
        zoneElement.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            zoneElement.style.transition = '';
        }, 300);
    }
};

// File upload handler
async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const zone = document.getElementById('drop-zone');
    if (!zone) return;

    // Show loading state
    zone.innerHTML = `<div class="animate-spin h-8 w-8 border-2 border-purple-500 rounded-full border-t-transparent mx-auto"></div>`;

    try {
        window.contextText = await extractTextFromPDF(file);
        
        // Show file with remove button
        zone.innerHTML = `
            <input type="file" id="pdf-upload" accept="application/pdf"
                class="absolute inset-0 opacity-0 cursor-pointer z-10">
            <div class="relative w-full z-0 pointer-events-none">
                <div class="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <ion-icon name="checkmark" class="text-green-400 text-xl"></ion-icon>
                </div>
                <p class="text-white font-bold mb-1 truncate px-2">${file.name}</p>
                <p class="text-xs text-green-400 mb-2">PDF Ready</p>
                <p class="text-xs text-gray-400 mb-3">Click anywhere to upload a different file</p>
                <button onclick="event.stopPropagation(); clearUploadedFile();" 
                    class="mt-2 px-4 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg text-xs font-medium transition flex items-center gap-2 mx-auto z-20 relative pointer-events-auto">
                    <ion-icon name="trash-outline"></ion-icon>
                    Remove File
                </button>
            </div>
        `;
        
        // Make drop zone hover effect work
        zone.classList.add('hover:bg-white/5');
        
        // Re-attach event listener to the new input
        const newInput = document.getElementById('pdf-upload');
        if (newInput) {
            newInput.addEventListener('change', handleFileUpload);
        }
        
        // Re-attach event listener to the new input
        const newInput = document.getElementById('pdf-upload');
        if (newInput) {
            newInput.addEventListener('change', handleFileUpload);
        }
    } catch (err) {
        console.error(err);
        zone.innerHTML = originalDropZoneContent;
        alert("Error reading PDF: " + err.message);
        
        // Re-attach event listener
        const newInput = document.getElementById('pdf-upload');
        if (newInput) {
            newInput.addEventListener('change', handleFileUpload);
        }
    }
}

// Attach event listener to file input
if (fileInput) {
    fileInput.addEventListener('change', handleFileUpload);
}

// --- API KEY UI LOGIC ---
window.toggleSettingsModal = () => {
    const el = document.getElementById('settings-modal');
    el.classList.toggle('hidden');
    // Pre-fill if exists
    if (!el.classList.contains('hidden')) {
        document.getElementById('api-key-input').value = getHFKey() || "";
    }
};

window.saveApiKey = () => {
    const key = document.getElementById('api-key-input').value;
    if (key.length < 5) return alert("Please enter a valid Token");
    setHFKey(key);
    toggleSettingsModal();
    alert("Token Saved! You can now generate quizzes.");
};

// Check on load
document.addEventListener('DOMContentLoaded', () => {
    // Wait for everything to load
    setTimeout(() => {
        if (!hasApiKey()) {
            toggleSettingsModal(); // Ask nicely
        }
    }, 1000);
});

// --- DIFFICULTY UI LOGIC ---
window.setDifficulty = (level) => {
    currentDifficulty = level;

    // Reset all buttons
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.className = "diff-btn py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-medium text-gray-400 hover:bg-white/10 transition";
    });

    // Highlight selected
    const el = document.getElementById(`diff-${level.toLowerCase()}`);
    if (el) {
        el.className = "diff-btn py-2 rounded-lg border border-brand-purple bg-brand-purple/20 text-xs font-bold text-white transition ring-2 ring-brand-purple/50";
    }
};

// --- QUESTION COUNT UI LOGIC ---
window.setQuestionCount = (count) => {
    currentQuestionCount = count;

    // Reset all buttons
    document.querySelectorAll('.count-btn').forEach(btn => {
        btn.className = "count-btn py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-medium text-gray-400 hover:bg-white/10 transition";
    });

    // Highlight selected
    const id = typeof count === 'string' ? `count-${count.toLowerCase()}` : `count-${count}`;
    const el = document.getElementById(id);
    if (el) {
        el.className = "count-btn py-2 rounded-lg border border-brand-purple bg-brand-purple/20 text-xs font-bold text-white transition ring-2 ring-brand-purple/50";
    }
};

// --- QUIZ GENERATION ---
window.generateQuiz = async () => {
    const userText = document.getElementById('ai-prompt')?.value || "";
    const finalText = (window.contextText || "") + "\n" + userText;

    if (finalText.trim().length < 10 && !window.contextText) {
        alert("Please upload a PDF or enter some text to generate a quiz!");
        return;
    }

    if (!hasApiKey()) {
        toggleSettingsModal();
        return;
    }

    // Disable button during generation
    const genBtn = document.getElementById('gen-btn');
    if (genBtn) {
        genBtn.disabled = true;
        genBtn.classList.add('opacity-50');
    }

    // --- NEW: CALL THE LIVING LOADER ---
    await showLivingLoader(`Generating ${currentDifficulty} Quiz`);
    // -----------------------------------

    try {
        const quiz = await generateQuizAI(finalText, currentDifficulty, currentQuestionCount);
        startQuiz(quiz);
    } catch (err) {
        console.error(err);
        document.getElementById('living-loader')?.remove();

        // Check error type and show appropriate message
        const errMsg = err.message || "Unknown error";
        const isKeyError = errMsg.toLowerCase().includes("key") || errMsg.includes("401") || errMsg.includes("unauthorized");
        const isNetworkError = errMsg.toLowerCase().includes("network") || errMsg.toLowerCase().includes("fetch");

        if (isNetworkError) {
            alert("Network Error: Make sure the Python server is running!\n\nRun: python3 server.py\n\nError: " + errMsg);
        } else if (isKeyError) {
            if (confirm("AI Error: Invalid or missing API Key.\n\nDo you want to update your key now?")) {
                toggleSettingsModal();
            }
        } else {
            alert("AI Generation Failed:\n" + errMsg + "\n\nPlease try again or check your API key.");
        }
    } finally {
        // Re-enable button
        if (genBtn) {
            genBtn.disabled = false;
            genBtn.classList.remove('opacity-50');
        }
    }
};

// --- GLOBAL VARIABLES (Check these are at top of file) ---
// If you already have them at the top, you don't need to paste them again.
// let currentQuiz = {};
// let qIndex = 0;
// let score = 0;

// --- 1. START QUIZ ---
window.startQuiz = (quiz) => {
    console.log("Starting Quiz...", quiz);
    if (!quiz || !quiz.questions || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
        alert("Error: Invalid quiz data. The quiz has no questions.");
        console.error("Invalid quiz:", quiz);
        return;
    }

    // Ensure quiz has a title
    if (!quiz.title) {
        quiz.title = "AI Generated Quiz";
    }

    currentQuiz = quiz;
    qIndex = 0; // Force Reset
    score = 0;
    userAnswers = [];
    
    // Switch to Quiz View
    router('quiz');

    // Small delay to ensure DOM is ready
    setTimeout(() => {
        renderQuestion();
    }, 100);
};

// --- 2. RENDER QUESTION ---
window.renderQuestion = () => {
    console.log("Rendering Question Index:", qIndex);

    const q = currentQuiz.questions[qIndex];
    if (!q) {
        console.error("Error: Question undefined for index", qIndex);
        return;
    }

    // Update Text
    const textEl = document.getElementById('question-text');
    if (textEl) textEl.innerText = q.q || q.question || "Question text missing";

    // Update Question Counter
    const qCurrentEl = document.getElementById('q-current');
    const qTotalEl = document.getElementById('q-total');
    if (qCurrentEl) qCurrentEl.innerText = qIndex + 1;
    if (qTotalEl) qTotalEl.innerText = currentQuiz.questions.length;

    // Update Progress
    const progressEl = document.getElementById('quiz-progress');
    if (progressEl) {
        const percent = ((qIndex + 1) / currentQuiz.questions.length) * 100;
        progressEl.style.width = `${percent}%`;
    }

    // Create Buttons
    const container = document.getElementById('options-container');
    if (!container) {
        console.error("Options container not found!");
        return;
    }
    
    container.innerHTML = ''; // Clear old buttons

    const options = q.options || [];
    if (options.length === 0) {
        container.innerHTML = '<p class="text-red-400">Error: No options found for this question.</p>';
        return;
    }

    options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = "w-full text-left p-5 rounded-xl border border-white/10 hover:border-brand-purple hover:bg-white/5 transition flex items-center gap-4 group animate-fade-in-up";
        btn.style.animationDelay = `${idx * 0.1}s`;
        btn.innerHTML = `
            <div class="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-sm text-gray-400 group-hover:border-brand-purple group-hover:text-brand-purple transition">
                <span class="font-bold">${String.fromCharCode(65 + idx)}</span>
            </div>
            <span class="text-gray-200 font-medium">${opt}</span>
        `;

        // CLICK EVENT
        btn.onclick = () => handleAnswer(btn, opt, q.answer);

        container.appendChild(btn);
    });
};

// --- 3. HANDLE ANSWER ---
window.handleAnswer = (btn, selected, correct) => {
    // Prevent double-clicking
    if (btn.disabled) return;
    
    // 1. Save the User's Choice for Review later
    const currentQ = currentQuiz.questions[qIndex];
    userAnswers.push({
        question: currentQ.q || currentQ.question,
        selected: selected,
        correct: correct,
        isCorrect: (selected.trim() === correct.trim())
    });

    // 2. Disable all buttons
    const allBtns = document.querySelectorAll('#options-container button');
    allBtns.forEach(b => {
        b.disabled = true;
        b.style.pointerEvents = 'none';
    });

    // 3. Scoring & Coloring with animation
    const isCorrect = selected.trim() === correct.trim();
    
    if (isCorrect) {
        btn.classList.add('bg-green-500/20', 'border-green-500', 'text-green-400');
        btn.style.transform = 'scale(1.05)';
        score++;
        // Play success sound if available (optional)
    } else {
        btn.classList.add('bg-red-500/20', 'border-red-500', 'text-red-400');
        // Highlight correct one
        allBtns.forEach(b => {
            const btnText = b.querySelector('span')?.innerText || b.innerText;
            if (btnText.includes(correct) || btnText.trim() === correct.trim()) {
                b.classList.remove('opacity-50');
                b.classList.add('bg-green-500/20', 'border-green-500', 'text-green-400');
                b.style.transform = 'scale(1.05)';
            }
        });
    }

    // 4. Move Next with smooth transition
    setTimeout(() => {
        if (qIndex < currentQuiz.questions.length - 1) {
            qIndex++;
            // Fade out current question
            const container = document.getElementById('options-container');
            const questionText = document.getElementById('question-text');
            if (container) container.style.opacity = '0';
            if (questionText) questionText.style.opacity = '0';
            
            setTimeout(() => {
                renderQuestion();
                // Fade in new question
                if (container) {
                    container.style.opacity = '1';
                    container.style.transition = 'opacity 0.3s ease-in';
                }
                if (questionText) {
                    questionText.style.opacity = '1';
                    questionText.style.transition = 'opacity 0.3s ease-in';
                }
            }, 300);
        } else {
            showResults();
            // Trigger confetti if available
            if (typeof confetti === 'function') {
                confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
            }
            // Show leaderboard view
            const leaderboardView = document.getElementById('view-leaderboard');
            if (leaderboardView) {
                // Hide quiz view first
                document.getElementById('view-quiz')?.classList.add('hidden');
                // Show leaderboard
                leaderboardView.classList.remove('hidden');
                leaderboardView.style.display = 'flex';
                leaderboardView.style.opacity = '0';
                setTimeout(() => {
                    leaderboardView.style.opacity = '1';
                    leaderboardView.style.transition = 'opacity 0.5s ease-out';
                }, 50);
            } else {
                router('dashboard');
            }
        }
    }, 1500);
};



// --- FORCE C PROGRAMMING FLASHCARDS ---
window.generateFlashcards = async () => {
    const userText = document.getElementById('ai-prompt')?.value || "";
    const finalText = (window.contextText || "") + "\n" + userText;

    if (finalText.trim().length < 10 && !window.contextText) {
        alert("Please upload a PDF or enter some text first!");
        return;
    }
    
    if (!hasApiKey()) {
        toggleSettingsModal();
        return;
    }

    const btn = document.getElementById('flash-btn');
    if (!btn) return;
    
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.classList.add('opacity-50');

    // 1. Show Spinner
    btn.innerHTML = `<div class="animate-spin h-5 w-5 border-2 border-purple-300 rounded-full border-t-transparent"></div> Creating...`;

    try {
        const data = await generateFlashcardsAI(finalText);
        startFlashcards(data);
    } catch (e) {
        console.error(e);
        const errMsg = e.message || "Unknown error";
        if (errMsg.toLowerCase().includes("network")) {
            alert("Network Error: Make sure the Python server is running!\n\nRun: python3 server.py");
        } else {
            alert("Failed to generate flashcards: " + errMsg);
        }
    } finally {
        btn.innerHTML = originalHTML;
        btn.disabled = false;
        btn.classList.remove('opacity-50');
    }
};

function startFlashcards(data) {
    // 1. Take the data and save it globally
    flashcards = data.flashcards;

    // 2. Reset to the first card
    fcIndex = 0;

    // 3. Switch the screen to "Flashcards View"
    router('flashcards');

    // 4. Draw the first card
    renderCard();
}

window.nextCard = () => {
    if (fcIndex < flashcards.length - 1) {
        fcIndex++;
        renderCard();
    }
};

window.prevCard = () => {
    if (fcIndex > 0) {
        fcIndex--;
        renderCard();
    }
};
// --- ANALYTICS CHART LOGIC ---

function initChart() {
    const ctx = document.getElementById('performanceChart');
    if (!ctx) return; // Safety check

    // Destroy old chart if exists (prevent duplicates)
    if (window.myChart) window.myChart.destroy();

    window.myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Quiz Score (%)',
                data: [65, 72, 68, 85, 82, 90, 88], // Dummy data for demo
                borderColor: '#7C3AED', // Brand Purple
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, 'rgba(124, 58, 237, 0.5)'); // Purple top
                    gradient.addColorStop(1, 'rgba(124, 58, 237, 0.0)'); // Transparent bottom
                    return gradient;
                },
                borderWidth: 3,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#7C3AED',
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4 // Smooth curves
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    padding: 10,
                    cornerRadius: 8,
                    displayColors: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#9CA3AF' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#9CA3AF' }
                }
            }
        }
    });
}

// AUTO-LOAD CHART ON DASHBOARD
// Add this to your existing router function or call it when dashboard loads
document.addEventListener('DOMContentLoaded', () => {
    // Wait a moment for layout to settle
    setTimeout(initChart, 500);
});

// Also trigger it when clicking "Dashboard" in sidebar
const dashboardBtn = document.querySelector('button[data-target="dashboard"]');
if (dashboardBtn) {
    dashboardBtn.addEventListener('click', () => setTimeout(initChart, 100));
}
// --- EXPLORE PAGE LOGIC ---
window.startDemoQuiz = async (topicName) => {
    // Check for API key first
    if (!hasApiKey()) {
        toggleSettingsModal();
        return;
    }

    // --- NEW: CALL THE LIVING LOADER ---
    await showLivingLoader(`Loading ${topicName}`);
    // -----------------------------------

    try {
        // Generate a demo quiz based on the topic
        const demoPrompt = `Generate a quiz about ${topicName}. Include 5 multiple choice questions with 4 options each. Make it educational and engaging.`;
        const quiz = await generateQuizAI(demoPrompt, "Medium", 5);
        quiz.title = topicName;
        startQuiz(quiz);
    } catch (e) {
        console.error(e);
        document.getElementById('living-loader')?.remove();
        alert("Failed to load quiz: " + e.message);
    }
};
// --- AUDIO LEARN / TEXT-TO-SPEECH ---

window.readCurrentCard = () => {
    // 1. Check if browser supports speech
    if (!('speechSynthesis' in window)) {
        alert("Sorry, your browser doesn't support Text-to-Speech.");
        return;
    }

    // 2. Stop any current speaking
    window.speechSynthesis.cancel();

    // 3. Get the text based on which side is showing
    const cardElement = document.getElementById('flashcard');
    const isFlipped = cardElement.classList.contains('flipped');

    // If flipped (Back), read the answer. If not flipped (Front), read the question.
    // Note: We access the global 'flashcards' and 'fcIndex' variables we created earlier.
    const currentCard = flashcards[fcIndex];
    const textToRead = isFlipped ? currentCard.back : currentCard.front;

    // 4. Create the Utterance
    const utterance = new SpeechSynthesisUtterance(textToRead);

    // Optional: Select a better voice (tries to find a "Google" or "English" voice)
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(voice => voice.name.includes("Google US English")) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    // 5. Speak
    utterance.rate = 1; // Normal speed
    utterance.pitch = 1; // Normal pitch
    window.speechSynthesis.speak(utterance);

    // Visual Feedback (Button Animation)
    const btn = document.querySelector('button[onclick="readCurrentCard()"] ion-icon');
    if (btn) {
        btn.setAttribute("name", "volume-high");
        btn.classList.add("animate-pulse");

        utterance.onend = () => {
            btn.classList.remove("animate-pulse");
        };
    }
};

// Bonus: Auto-stop audio when leaving the page or flipping card
document.getElementById('flashcard').addEventListener('click', () => {
    window.speechSynthesis.cancel();
});
// --- AI GURU CHATBOT LOGIC ---

window.toggleChat = () => {
    const chat = document.getElementById('chat-window');
    if (!chat) return;
    
    const isOpen = chat.classList.contains('open');
    chat.classList.toggle('open');
    
    // Update welcome message if context is available
    if (!isOpen && window.contextText) {
        const welcomeMsg = document.getElementById('welcome-message');
        if (welcomeMsg) {
            const msgDiv = welcomeMsg.querySelector('.bg-white\\/10');
            if (msgDiv) {
                msgDiv.innerHTML = "Hi! I've analyzed your uploaded content. Ask me anything about it! I can help explain concepts, answer questions, and provide detailed information. 🤖";
            }
        }
    }
    
    // Focus input when opened
    if (!isOpen) {
        setTimeout(() => {
            const input = document.getElementById('chat-input');
            if (input) input.focus();
        }, 300);
    }
};

// Clear chat history
window.clearChat = () => {
    chatHistory = [];
    const container = document.getElementById('chat-messages');
    if (container) {
        container.innerHTML = `
            <div class="flex gap-2" id="welcome-message">
                <div class="w-8 h-8 rounded-full bg-brand-purple flex items-center justify-center flex-shrink-0">
                    <ion-icon name="sparkles"></ion-icon>
                </div>
                <div class="bg-white/10 p-3 rounded-2xl rounded-tl-none text-gray-200">
                    Hi! I'm your AI Guru. ${window.contextText ? "I've analyzed your uploaded content. " : ""}Ask me anything! I can help explain concepts, answer questions, and provide detailed information. 🤖
                </div>
            </div>
        `;
    }
};

window.handleChatEnter = (e) => {
    if (e.key === 'Enter') sendChatMessage();
};

// --- FULLY FUNCTIONAL AI CHAT (Like ChatGPT/Gemini) ---
window.sendChatMessage = async () => {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    // Check for API key
    if (!hasApiKey()) {
        addMessage("Please set your API key first by clicking 'API Key' in the sidebar.", 'ai');
        toggleSettingsModal();
        return;
    }

    // 1. Add User Message
    addMessage(text, 'user');
    
    // Add to chat history
    chatHistory.push({ role: 'user', content: text });
    
    input.value = '';
    input.disabled = true;

    // 2. Show Typing Indicator
    const typingId = addTypingIndicator();

    try {
        // 3. Get context from uploaded PDF/text
        const contextText = window.contextText || "";
        
        // 4. Call AI with conversation history and context
        const aiResponse = await chatWithAI(text, chatHistory.slice(0, -1), contextText);
        
        // 5. Remove typing indicator
        removeMessage(typingId);
        
        // 6. Add AI response to chat
        addMessage(aiResponse, 'ai');
        
        // 7. Add to chat history
        chatHistory.push({ role: 'assistant', content: aiResponse });
        
        // Limit history to last 10 messages to avoid token limits
        if (chatHistory.length > 10) {
            chatHistory = chatHistory.slice(-10);
        }
        
    } catch (error) {
        console.error("Chat error:", error);
        removeMessage(typingId);
        
        const errorMsg = error.message || "Failed to get response. Please check your API key and try again.";
        addMessage(`Sorry, I encountered an error: ${errorMsg}`, 'ai');
    } finally {
        input.disabled = false;
        input.focus();
    }
};
function addMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');

    if (sender === 'user') {
        div.className = 'msg-user fade-in';
        div.innerText = text;
    } else {
        div.className = 'flex gap-2 fade-in';
        // Format AI response with markdown-like formatting
        const formattedText = formatAIResponse(text);
        div.innerHTML = `
            <div class="w-8 h-8 rounded-full bg-brand-purple flex items-center justify-center flex-shrink-0 mt-1"><ion-icon name="sparkles"></ion-icon></div>
            <div class="msg-ai">${formattedText}</div>
        `;
    }

    container.appendChild(div);
    container.scrollTop = container.scrollHeight; // Auto scroll to bottom
}

// Format AI response with basic markdown support
function formatAIResponse(text) {
    // Convert line breaks to <br>
    let formatted = text.replace(/\n\n/g, '</p><p class="mb-2">');
    formatted = formatted.replace(/\n/g, '<br>');
    
    // Wrap in paragraph tags
    if (!formatted.startsWith('<p')) {
        formatted = '<p class="mb-2">' + formatted + '</p>';
    }
    
    // Bold text (**text**)
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>');
    
    // Code blocks (`code`)
    formatted = formatted.replace(/`([^`]+)`/g, '<code class="bg-black/30 px-1.5 py-0.5 rounded text-purple-300 font-mono text-xs">$1</code>');
    
    // Links
    formatted = formatted.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" class="text-blue-400 hover:underline">$1</a>');
    
    return formatted;
}

function addTypingIndicator() {
    const container = document.getElementById('chat-messages');
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = 'flex gap-2 fade-in';
    div.innerHTML = `
        <div class="w-8 h-8 rounded-full bg-brand-purple flex items-center justify-center flex-shrink-0 mt-1"><ion-icon name="sparkles"></ion-icon></div>
        <div class="msg-ai flex items-center gap-1 h-10">
            <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}
// --- PRO CONTROLS: KEYBOARD SHORTCUTS ---

document.addEventListener('keydown', (e) => {
    // 1. Identify which view is active
    const isFlashcards = !document.getElementById('view-flashcards').classList.contains('hidden');
    const isQuiz = !document.getElementById('view-quiz').classList.contains('hidden');
    const isChatOpen = document.getElementById('chat-window').classList.contains('open');

    // 2. GLOBAL: Escape Key closes things
    if (e.key === 'Escape') {
        if (isChatOpen) toggleChat();
        // If in a sub-view, go back to dashboard
        if (isFlashcards || isQuiz) router('dashboard');
    }

    // 3. FLASHCARD SHORTCUTS
    if (isFlashcards) {
        if (e.code === 'Space') {
            e.preventDefault(); // Stop page scrolling
            document.getElementById('flashcard').classList.toggle('flipped');
        }
        if (e.key === 'ArrowRight') nextCard();
        if (e.key === 'ArrowLeft') prevCard();
        if (e.key === 'r' || e.key === 'R') readCurrentCard(); // Press 'R' to read audio
    }

    // 4. QUIZ SHORTCUTS (A, B, C, D to answer)
    if (isQuiz) {
        // Only works if options are standard
        const options = document.getElementById('options-container').querySelectorAll('button');
        if (e.key === '1' && options[0]) options[0].click();
        if (e.key === '2' && options[1]) options[1].click();
        if (e.key === '3' && options[2]) options[2].click();
        if (e.key === '4' && options[3]) options[3].click();
    }
});
// --- SCRATCHPAD LOGIC ---

const canvas = document.getElementById('drawing-canvas');
const ctx = canvas.getContext('2d');
let painting = false;

// Resize canvas to fit screen
function resizeCanvas() {
    canvas.width = document.getElementById('canvas-container').clientWidth;
    canvas.height = document.getElementById('canvas-container').clientHeight;
    // Default styling
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
}

window.toggleScratchpad = () => {
    const el = document.getElementById('scratchpad-overlay');
    el.classList.toggle('hidden');

    if (!el.classList.contains('hidden')) {
        // Initialize canvas when opened
        resizeCanvas();
    }
};

window.setPenColor = (color) => {
    ctx.strokeStyle = color;
};

window.clearCanvas = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
};

// DRAWING EVENTS
function startPosition(e) {
    painting = true;
    draw(e);
}

function endPosition() {
    painting = false;
    ctx.beginPath(); // Reset path so lines don't connect
}

function draw(e) {
    if (!painting) return;

    // Calculate position relative to canvas
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
}

// Event Listeners for Mouse
canvas.addEventListener('mousedown', startPosition);
canvas.addEventListener('mouseup', endPosition);
canvas.addEventListener('mousemove', draw);

// Event Listeners for Touch (Mobile support)
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Stop scrolling
    startPosition(e.touches[0]);
});
canvas.addEventListener('touchend', endPosition);
canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    draw(e.touches[0]);
});

// Window resize handling
window.addEventListener('resize', () => {
    if (!document.getElementById('scratchpad-overlay').classList.contains('hidden')) {
        resizeCanvas();
    }
});
// --- EXPORT TO PDF LOGIC ---

window.downloadPDF = () => {
    // 1. Check if we have a quiz
    if (!currentQuiz) return alert("No quiz to download!");

    // 2. Create a "Clean" printable structure in memory
    // We do this so we don't print the dark mode UI/Buttons
    const container = document.createElement('div');
    container.style.padding = '40px';
    container.style.fontFamily = 'Arial, sans-serif';
    container.style.color = 'black';
    container.style.background = 'white';

    // Header
    const date = new Date().toLocaleDateString();
    container.innerHTML += `
        <div style="border-bottom: 2px solid #7C3AED; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between;">
            <div>
                <h1 style="margin: 0; color: #7C3AED;">${currentQuiz.title || "EduQuiz AI Generated"}</h1>
                <p style="margin: 5px 0 0 0; color: #666;">AI-Generated Worksheet</p>
            </div>
            <div style="text-align: right;">
                <p style="margin: 0; font-weight: bold;">Date: ${date}</p>
                <p style="margin: 0;">Score: ____ / ${currentQuiz.questions.length}</p>
            </div>
        </div>
    `;

    // Questions
    currentQuiz.questions.forEach((q, index) => {
        let optionsHTML = '';
        q.options.forEach(opt => {
            optionsHTML += `
                <div style="margin: 8px 0; display: flex; align-items: center; gap: 10px;">
                    <div style="width: 15px; height: 15px; border: 1px solid black; border-radius: 50%;"></div>
                    <span>${opt}</span>
                </div>
            `;
        });

        container.innerHTML += `
            <div style="margin-bottom: 30px; page-break-inside: avoid;">
                <h3 style="margin-bottom: 10px;">${index + 1}. ${q.q}</h3>
                <div style="margin-left: 20px;">${optionsHTML}</div>
            </div>
        `;
    });

    // Footer
    container.innerHTML += `
        <div style="margin-top: 50px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px;">
            Generated by EduQuiz AI • The Future of Learning
        </div>
    `;

    // 3. Generate PDF
    // We trick html2pdf to use this off-screen element
    const opt = {
        margin: 0.5,
        filename: 'EduQuiz_Worksheet.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // Show a toast/alert
    const btn = document.querySelector('button[onclick="downloadPDF()"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = `<ion-icon name="time"></ion-icon> Saving...`;

    html2pdf().set(opt).from(container).save().then(() => {
        btn.innerHTML = originalText;
        // Optional: Celebration
        confetti({ particleCount: 50, spread: 40, origin: { y: 0.8 } });
    });
};
// --- 3D WORD CLOUD INITIALIZATION ---

function initWordCloud() {
    try {
        TagCanvas.Start('topic-cloud-canvas', 'topic-tags', {
            textColour: '#ffffff',     // White text
            outlineColour: '#7C3AED',  // Your Brand Purple for the glow effect
            outlineMethod: 'colour',   // Use color outline instead of block
            reverse: true,             // Spins opposite to mouse movement (feels more natural)
            depth: 0.8,                // How "deep" the 3D effect looks
            maxSpeed: 0.05,            // Speed of rotation
            minSpeed: 0.01,
            textFont: 'Outfit, sans-serif', // Match your site font
            weightMode: 'size',        // Use the font-sizes defined in the HTML list
            wheelZoom: false,          // Disable zooming with mouse wheel
            fadeIn: 1000,              // Fade in effect on load
            shadow: '#cc99ff',         // Subtle purple shadow
            shadowBlur: 3,
            initial: [0.1, -0.1]       // Initial slow spin direction
        });
    } catch (e) {
        // Fallback if canvas isn't supported (rare nowadays)
        console.log("Canvas error: ", e);
        document.getElementById('topic-cloud-canvas').style.display = 'none';
        // You could show a simple list here as a backup if you wanted
    }
}

// Start the cloud when the page finishes loading
window.addEventListener('load', function () {
    // We wrap it in a slight delay to ensure elements are rendered
    setTimeout(initWordCloud, 500);
});

// Optional: Resize cloud if window changes size to keep it centered
let resizeTimer;
window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
        // Reload TagCanvas to adjust to new container size
        TagCanvas.Delete('topic-cloud-canvas');
        initWordCloud();
    }, 250);
});
// --- LIVING LOADER LOGIC ---

window.showLivingLoader = async (taskName = "Generating") => {
    // 1. Create the Overlay
    const loader = document.createElement('div');
    loader.id = 'living-loader';
    loader.className = "fixed inset-0 z-[100] flex flex-col items-center justify-center fade-in";

    loader.innerHTML = `
        <div class="relative mb-8">
            <div class="w-24 h-24 bg-brand-purple rounded-3xl flex items-center justify-center loader-pulse relative z-10">
                <ion-icon name="sparkles" class="text-5xl text-white"></ion-icon>
            </div>
            <div class="absolute inset-0 bg-purple-500 blur-2xl opacity-50"></div>
        </div>

        <h2 id="loader-msg" class="text-3xl md:text-4xl loader-text mb-4 text-center">Initializing AI...</h2>
        
        <div class="w-64 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div id="loader-bar" class="h-full bg-gradient-to-r from-purple-500 to-blue-500 w-0 transition-all duration-300 ease-out"></div>
        </div>
        
        <p class="text-gray-500 text-sm mt-4 font-mono">Process ID: <span id="proc-id">8492</span></p>
    `;

    document.body.appendChild(loader);

    // 2. The "Script" of messages to show
    const messages = [
        "Analyzing content structure...",
        "Identifying key concepts...",
        "Connecting to Neural Network...",
        "Drafting difficult questions...",
        "Reviewing answers for accuracy...",
        "Finalizing quiz assets..."
    ];

    // 3. Cycle through messages
    const totalTime = 3000; // 3 seconds total wait
    const stepTime = totalTime / messages.length;

    for (let i = 0; i < messages.length; i++) {
        // Update Text
        document.getElementById('loader-msg').innerText = messages[i];

        // Update Progress Bar
        const percentage = ((i + 1) / messages.length) * 100;
        document.getElementById('loader-bar').style.width = `${percentage}%`;

        // Random "Process ID" flicker for tech effect
        document.getElementById('proc-id').innerText = Math.floor(Math.random() * 9000) + 1000;

        // Wait
        await new Promise(r => setTimeout(r, stepTime));
    }

    // 4. Cleanup
    loader.classList.add('opacity-0'); // Fade out
    setTimeout(() => loader.remove(), 500);
};
// --- LOGOUT LOGIC ---
window.logout = () => {
    if (confirm("Are you sure you want to log out?")) {
        // Optional: Clear any stored data
        // localStorage.clear();

        // Redirect to Auth Page
        window.location.href = 'auth.html';
    }
};
// --- STUDENT JOIN LOGIC (DEBUG VERSION) ---
window.joinClass = async () => {
    console.log("Join button clicked!"); // Check console for this

    const input = document.getElementById('join-code-input');
    if (!input) {
        alert("Error: Could not find the input box (id='join-code-input'). Check your HTML.");
        return;
    }

    const code = input.value.trim();
    console.log("Code entered:", code);

    // 1. Validation
    if (code.length < 6) {
        alert("Please enter a valid 6-digit code (e.g., 882 104).");
        return;
    }

    // 2. Simulation Effect
    if (typeof showLivingLoader === "function") {
        await showLivingLoader("Connecting to Room " + code);
    } else {
        // Fallback if loader is missing
        alert("Connecting...");
    }

    // 3. Success Logic
    setTimeout(() => {
        // Use the Demo Quiz trigger
        if (typeof startDemoQuiz === "function") {
            startDemoQuiz("Physics Live");
        } else {
            alert("Success! Joined Room: " + code);
        }
    }, 2000);
};// --- CLOSE LEADERBOARD ---
window.closeLeaderboard = () => {
    const leaderboardView = document.getElementById('view-leaderboard');
    if (leaderboardView) {
        leaderboardView.style.opacity = '0';
        setTimeout(() => {
            leaderboardView.classList.add('hidden');
            leaderboardView.style.display = 'none';
            router('dashboard');
        }, 300);
    }
};

// --- EMERGENCY DEMO RESET ---
// Type 'resetApp()' in the browser console (F12) to fix everything instantly.
window.resetApp = () => {
    localStorage.clear();
    location.reload();
};
// --- RENDER CARD FUNCTION (Paste at the bottom of ui.js) ---
window.renderCard = () => {
    // 1. Safety Check
    if (!flashcards || flashcards.length === 0) {
        console.error("No flashcards available");
        return;
    }

    // 2. Get current card data
    const card = flashcards[fcIndex];
    if (!card) {
        console.error("Card not found at index:", fcIndex);
        return;
    }

    // 3. Find the HTML elements (Using the IDs from your design)
    const frontEl = document.getElementById('fc-front');
    const backEl = document.getElementById('fc-back');
    const cardWrapper = document.getElementById('flashcard');
    const fcCurrentEl = document.getElementById('fc-current');
    const fcTotalEl = document.getElementById('fc-total');

    // 4. Update the text - handle both term/def and front/back formats
    const frontText = card.front || card.term || "Front text missing";
    const backText = card.back || card.def || card.definition || "Back text missing";
    
    if (frontEl) frontEl.innerText = frontText;
    if (backEl) backEl.innerText = backText;

    // 5. Update counter
    if (fcCurrentEl) fcCurrentEl.innerText = fcIndex + 1;
    if (fcTotalEl) fcTotalEl.innerText = flashcards.length;

    // 6. Reset flip state so it shows the front first
    if (cardWrapper) cardWrapper.classList.remove('flipped');

    console.log("Card Rendered:", frontText);
};
// --- CALCULATE AND SHOW RESULTS ---
// --- SHOW RESULTS & AUTO-GENERATE DETAILED ANALYSIS ---
window.showResults = async () => {
    // 1. Calculate Stats
    const total = currentQuiz.questions.length;
    const correct = score;
    const wrong = total - score;
    const percentage = Math.round((correct / total) * 100);

    // 2. Update Left Panel (Stats)
    const pScore = document.getElementById('result-correct');
    const pWrong = document.getElementById('result-wrong');
    const pPercent = document.getElementById('result-percent');

    if (pScore) pScore.innerText = correct + "/" + total;
    if (pWrong) pWrong.innerText = wrong;
    if (pPercent) {
        pPercent.innerText = percentage + "%";
        // Color Coding
        if (percentage >= 80) pPercent.className = "text-3xl font-bold text-green-400";
        else if (percentage >= 50) pPercent.className = "text-3xl font-bold text-yellow-400";
        else pPercent.className = "text-3xl font-bold text-red-400";
    }

    // 3. AUTO-GENERATE RIGHT PANEL (Detailed Analysis)
    const container = document.getElementById('review-container');
    if (container) {
        container.innerHTML = '<div class="text-center py-8"><div class="animate-spin h-8 w-8 border-2 border-purple-500 rounded-full border-t-transparent mx-auto"></div><p class="text-gray-400 mt-4">Generating detailed analysis...</p></div>';

        // Generate detailed analysis for each question
        for (let index = 0; index < userAnswers.length; index++) {
            const item = userAnswers[index];
            const isCorrect = item.isCorrect;
            const borderClass = isCorrect ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5';
            const icon = isCorrect ? 'checkmark-circle' : 'close-circle';
            const iconColor = isCorrect ? 'text-green-400' : 'text-red-400';

            // Get the original question data for explanation
            const originalQuestion = currentQuiz.questions[index];
            const explanation = originalQuestion?.explanation || "No explanation available.";

            // Try to get detailed analysis (with sources)
            let detailedAnalysis = null;
            if (hasApiKey()) {
                try {
                    detailedAnalysis = await getDetailedAnalysis(
                        item.question,
                        item.selected,
                        item.correct,
                        explanation,
                        currentQuiz.title || "General Knowledge"
                    );
                } catch (error) {
                    console.error("Failed to get detailed analysis:", error);
                    // Continue with basic analysis
                }
            }

            // Build the HTML with detailed information
            let analysisHTML = `
                <div class="p-6 rounded-xl border ${borderClass} flex gap-4 items-start animate-fade-in group hover:bg-white/5 transition mb-4">
                    <div class="mt-1 flex-shrink-0">
                        <ion-icon name="${icon}" class="text-2xl ${iconColor}"></ion-icon>
                    </div>
                    <div class="w-full">
                        <div class="flex justify-between items-start mb-3">
                            <h4 class="text-gray-200 font-medium text-base mb-2 leading-relaxed">
                                <span class="text-white/40 font-bold mr-2">Q${index + 1}</span> ${item.question}
                            </h4>
                        </div>
                        
                        <div class="grid grid-cols-1 gap-3 mt-3 text-sm bg-black/20 p-4 rounded-lg">
                            ${!isCorrect ? `
                                <div class="flex items-start gap-2 text-red-300 pb-2 border-b border-red-500/20">
                                    <ion-icon name="close" class="mt-0.5"></ion-icon>
                                    <div>
                                        <span class="font-bold opacity-70">Your Answer:</span> 
                                        <span class="ml-2">${item.selected}</span>
                                    </div>
                                </div>
                            ` : ''}
                            <div class="flex items-start gap-2 text-green-300 pb-2 border-b border-green-500/20">
                                <ion-icon name="checkmark" class="mt-0.5"></ion-icon>
                                <div>
                                    <span class="font-bold opacity-70">Correct Answer:</span> 
                                    <span class="ml-2">${item.correct}</span>
                                </div>
                            </div>
                            
                            ${detailedAnalysis ? `
                                <div class="pt-2 space-y-3">
                                    <div>
                                        <h5 class="text-white font-bold text-sm mb-2 flex items-center gap-2">
                                            <ion-icon name="book-outline"></ion-icon>
                                            Detailed Explanation
                                        </h5>
                                        <p class="text-gray-300 text-sm leading-relaxed">${detailedAnalysis.detailedExplanation}</p>
                                    </div>
                                    
                                    ${detailedAnalysis.keyConcepts && detailedAnalysis.keyConcepts.length > 0 ? `
                                        <div>
                                            <h5 class="text-white font-bold text-sm mb-2 flex items-center gap-2">
                                                <ion-icon name="key-outline"></ion-icon>
                                                Key Concepts
                                            </h5>
                                            <div class="flex flex-wrap gap-2">
                                                ${detailedAnalysis.keyConcepts.map(concept => `
                                                    <span class="px-2 py-1 bg-purple-500/20 text-purple-300 rounded-lg text-xs border border-purple-500/30">${concept}</span>
                                                `).join('')}
                                            </div>
                                        </div>
                                    ` : ''}
                                    
                                    ${detailedAnalysis.sources && detailedAnalysis.sources.length > 0 ? `
                                        <div>
                                            <h5 class="text-white font-bold text-sm mb-2 flex items-center gap-2">
                                                <ion-icon name="library-outline"></ion-icon>
                                                Trusted Sources
                                            </h5>
                                            <div class="space-y-2">
                                                ${detailedAnalysis.sources.map(source => `
                                                    <a href="${source.url}" target="_blank" class="flex items-start gap-2 text-blue-400 hover:text-blue-300 transition group">
                                                        <ion-icon name="open-outline" class="mt-0.5 text-xs"></ion-icon>
                                                        <div>
                                                            <div class="font-medium group-hover:underline">${source.title}</div>
                                                            <div class="text-xs text-gray-500">${source.description}</div>
                                                        </div>
                                                    </a>
                                                `).join('')}
                                            </div>
                                        </div>
                                    ` : ''}
                                    
                                    ${detailedAnalysis.studyTips && detailedAnalysis.studyTips.length > 0 ? `
                                        <div>
                                            <h5 class="text-white font-bold text-sm mb-2 flex items-center gap-2">
                                                <ion-icon name="bulb-outline"></ion-icon>
                                                Study Tips
                                            </h5>
                                            <ul class="list-disc list-inside space-y-1 text-gray-300 text-sm ml-2">
                                                ${detailedAnalysis.studyTips.map(tip => `<li>${tip}</li>`).join('')}
                                            </ul>
                                        </div>
                                    ` : ''}
                                    
                                    ${detailedAnalysis.commonMistakes ? `
                                        <div class="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                                            <h5 class="text-yellow-400 font-bold text-sm mb-1 flex items-center gap-2">
                                                <ion-icon name="warning-outline"></ion-icon>
                                                Common Mistakes
                                            </h5>
                                            <p class="text-yellow-200 text-sm">${detailedAnalysis.commonMistakes}</p>
                                        </div>
                                    ` : ''}
                                </div>
                            ` : `
                                <div class="pt-2">
                                    <h5 class="text-white font-bold text-sm mb-2">Explanation</h5>
                                    <p class="text-gray-300 text-sm">${explanation}</p>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            `;

            // Append to container (or replace loading message for first item)
            if (index === 0) {
                container.innerHTML = analysisHTML;
            } else {
                container.innerHTML += analysisHTML;
            }
        }
    }
};
// --- TOGGLE & RENDER REVIEW LIST ---
window.toggleReview = () => {
    const section = document.getElementById('review-section');
    const container = document.getElementById('review-container');

    // Toggle Visibility
    section.classList.toggle('hidden');

    // If we are opening it, generate the list
    if (!section.classList.contains('hidden')) {
        container.innerHTML = ''; // Clear old data

        userAnswers.forEach((item, index) => {
            const isCorrect = item.isCorrect;

            // Choose Color: Green if correct, Red if wrong
            const borderClass = isCorrect ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5';
            const icon = isCorrect ? 'checkmark-circle' : 'close-circle';
            const iconColor = isCorrect ? 'text-green-400' : 'text-red-400';

            container.innerHTML += `
                <div class="p-4 rounded-xl border ${borderClass} flex gap-4 items-start animate-fade-in">
                    <ion-icon name="${icon}" class="text-2xl ${iconColor} mt-1 shrink-0"></ion-icon>
                    <div class="w-full">
                        <p class="text-gray-300 font-medium text-sm mb-2">Q${index + 1}: ${item.question}</p>
                        
                        <div class="flex flex-col gap-1 text-xs">
                            ${!isCorrect ? `
                                <div class="flex items-center gap-2 text-red-400">
                                    <span class="font-bold uppercase">You Chose:</span> ${item.selected}
                                </div>
                            ` : ''}
                            <div class="flex items-center gap-2 text-green-400">
                                <span class="font-bold uppercase">Correct Answer:</span> ${item.correct}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        // Auto scroll to review section
        setTimeout(() => section.scrollIntoView({ behavior: 'smooth' }), 100);
    }
};