# 📖 Complete Step-by-Step Setup Guide

This guide will walk you through everything you need to do, step by step, with exact commands and examples.

---

## 🎯 What You Need Before Starting

1. **Python 3** installed on your computer
2. **A web browser** (Chrome, Firefox, Safari, or Edge)
3. **An OpenRouter API key** (we'll get this for free)

---

## 📝 STEP 1: Check if Python is Installed

### What to do:
Open your **Terminal** (Mac/Linux) or **Command Prompt** (Windows).

### Where to type:
In the terminal, type this command:

```bash
python3 --version
```

### What you should see:
```
Python 3.8.5
```
(or any version number like 3.7, 3.9, 3.10, etc.)

### ❌ If you see an error:
- **Mac/Linux**: Install Python from [python.org](https://www.python.org/downloads/)
- **Windows**: Install Python from [python.org](https://www.python.org/downloads/) and check "Add Python to PATH" during installation

---

## 📝 STEP 2: Navigate to Your Project Folder

### What to do:
Open Terminal/Command Prompt and go to your project folder.

### Where to type:
```bash
cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project
```

**For Windows users**, it might look like:
```bash
cd C:\Users\YourName\Desktop\Website\ASEP\0010\ASEP-Endsem-03\project
```

### How to check if you're in the right place:
Type:
```bash
ls
```
(Mac/Linux) or
```bash
dir
```
(Windows)

You should see files like:
- `server.py`
- `app.html`
- `index.html`
- `package.json`
- etc.

---

## 📝 STEP 3: Get Your Free OpenRouter API Key

### What to do:
Get a free API key from OpenRouter (this is free and takes 2 minutes).

### Step-by-step:

1. **Open your web browser**
2. **Go to**: https://openrouter.ai/keys
3. **Click** "Sign Up" or "Log In" (you can use Google/GitHub to sign in quickly)
4. **After logging in**, you'll see a page with API keys
5. **Click** "Create Key" or copy an existing key
6. **Copy the key** - it will look like: `sk-or-v1-abc123def456...` (long string)

### 📋 Save this key somewhere safe - you'll need it in Step 5!

---

## 📝 STEP 4: Start the Python Server

### What to do:
Start the server that handles API requests.

### Where to type:
In your terminal (make sure you're in the project folder from Step 2), type:

```bash
python3 server.py
```

### What you should see:
```
🚀 EduQuiz Server running on http://localhost:8080
Use this server instead of 'python3 -m http.server'
```

### ✅ Success!
The server is now running. **Keep this terminal window open!** Don't close it.

### ❌ If you see an error:

**Error: "python3: command not found"**
- Try: `python server.py` (without the "3")
- Or install Python 3

**Error: "Port 8080 already in use"**
- Close any other programs using port 8080
- Or change the port number in `server.py` (line 8: `PORT = 8080`)

---

## 📝 STEP 5: Open the Application in Your Browser

### What to do:
Open the main application page.

### Step-by-step:

1. **Open your web browser** (Chrome, Firefox, Safari, or Edge)
2. **In the address bar**, type:
   ```
   http://localhost:8080/app.html
   ```
3. **Press Enter**

### What you should see:
- A dark-themed dashboard with a sidebar on the left
- Options like "Dashboard", "Explore", "AI Studio"
- A purple/blue gradient background

### ✅ Success!
The application is now open in your browser.

---

## 📝 STEP 6: Set Up Your API Key

### What to do:
Enter your OpenRouter API key so the app can generate quizzes.

### Step-by-step:

1. **In the browser** (where the app is open)
2. **Look at the left sidebar**
3. **Click on** "API Key" (it has a key icon 🔑)
4. **A popup window will appear**
5. **In the text box**, paste your API key (the one you copied in Step 3)
   - It should look like: `sk-or-v1-abc123def456...`
6. **Click** "Save & Continue"

### ✅ Success!
You should see a message that the key was saved.

### ❌ If the popup doesn't appear:
- Try refreshing the page (F5 or Cmd+R)
- Check the browser console for errors (F12 → Console tab)

---

## 📝 STEP 7: Generate Your First Quiz

### What to do:
Create a quiz from text or a PDF.

### Option A: Using Text (Easiest for First Time)

1. **Click** "AI Studio" in the left sidebar
2. **In the text area** (big box that says "Paste your notes, essay, or topic here...")
3. **Type or paste some text**, for example:
   ```
   Python is a programming language. It was created by Guido van Rossum. 
   Python uses indentation to define code blocks. Variables in Python 
   don't need type declarations. Python supports object-oriented programming.
   ```
4. **Select difficulty**: Click "Easy", "Medium", or "Hard" (Medium is selected by default)
5. **Select number of questions**: Click "5", "10", "15", or "Auto" (5 is selected by default)
6. **Click** the big purple button "Generate Quiz"

### What happens:
- You'll see a loading animation with messages like "Analyzing content structure..."
- Wait 10-30 seconds (the AI is generating your quiz!)
- The quiz will appear automatically

### ✅ Success!
You should see your first question with 4 answer options!

---

### Option B: Using a PDF File

1. **Click** "AI Studio" in the left sidebar
2. **In the "Source Material" section**, you'll see a box that says "Click to upload PDF"
3. **Click** that box
4. **Select a PDF file** from your computer
5. **Wait** for it to upload (you'll see a green checkmark when done)
6. **Optionally**, add more text in the text area below
7. **Click** "Generate Quiz"

### ✅ Success!
The quiz will be generated from your PDF content!

---

## 📝 STEP 8: Take the Quiz

### What to do:
Answer the questions and see your results.

### Step-by-step:

1. **Read the question** at the top
2. **Click on one of the 4 answer options** (A, B, C, or D)
3. **The answer will be highlighted**:
   - ✅ Green = Correct answer
   - ❌ Red = Wrong answer (correct one will also show in green)
4. **Wait 1.5 seconds** - the next question will appear automatically
5. **Continue** until all questions are answered
6. **At the end**, you'll see your results:
   - Score percentage
   - Number of correct/wrong answers
   - Detailed review of each question

### ✅ Success!
You've completed your first quiz!

---

## 📝 STEP 9: Generate Flashcards

### What to do:
Create flashcards from your text or PDF.

### Step-by-step:

1. **In AI Studio**, upload a PDF or enter text (same as Step 7)
2. **Click** the button "Generate Flashcards" (below the Generate Quiz button)
3. **Wait** for generation (10-30 seconds)
4. **You'll see flashcards**:
   - **Click a card** to flip it (front/back)
   - **Use arrow buttons** or keyboard arrows (← →) to navigate
   - **Press 'R'** to hear text-to-speech
   - **Press Space** to flip

### ✅ Success!
You now have interactive flashcards!

---

## 🎯 Quick Reference: Common Tasks

### To Start the Server:
```bash
cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project
python3 server.py
```

### To Open the App:
```
http://localhost:8080/app.html
```

### To Stop the Server:
- Press `Ctrl + C` in the terminal where the server is running

### To Restart After Making Changes:
1. Stop the server (Ctrl + C)
2. Start it again: `python3 server.py`
3. Refresh the browser (F5)

---

## ❓ Troubleshooting

### Problem: "Network Error" when generating quiz

**Solution:**
1. Check if the server is running (Step 4)
2. Make sure the terminal shows: "🚀 EduQuiz Server running..."
3. Try refreshing the browser page

### Problem: "Invalid API Key" error

**Solution:**
1. Go to https://openrouter.ai/keys
2. Make sure you copied the full key (starts with `sk-or-v1-`)
3. Click "API Key" in the app sidebar
4. Paste the key again and save

### Problem: Server won't start

**Solution:**
1. Make sure you're in the correct folder (use `cd` command)
2. Check if Python is installed: `python3 --version`
3. Try: `python server.py` (without the "3")

### Problem: Page shows "Cannot connect"

**Solution:**
1. Make sure the server is running (check terminal)
2. Make sure you're using: `http://localhost:8080/app.html`
3. Don't use `file://` - use `http://localhost:8080/`

---

## 📋 Summary Checklist

- [ ] Python 3 installed
- [ ] Navigated to project folder
- [ ] Got OpenRouter API key
- [ ] Started Python server (`python3 server.py`)
- [ ] Opened browser to `http://localhost:8080/app.html`
- [ ] Entered API key in settings
- [ ] Generated first quiz
- [ ] Created flashcards

---

## 🎉 You're All Set!

Now you can:
- Generate quizzes from any text or PDF
- Create flashcards for studying
- Track your performance
- Use the AI chat assistant

**Remember:** Always keep the terminal window open while using the app (the server needs to be running)!

---

## 💡 Pro Tips

1. **Keep the server running**: Don't close the terminal window
2. **Use keyboard shortcuts**: 
   - `1-4` keys to answer quiz questions quickly
   - `Space` to flip flashcards
   - `Escape` to go back
3. **Save your API key**: Write it down somewhere safe
4. **Try different difficulties**: Easy, Medium, Hard give different question types
5. **Use PDFs**: They work great for textbook chapters or lecture notes

---

**Need Help?** Check the browser console (F12) for error messages, or make sure all steps above are completed correctly.
