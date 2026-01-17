# ⚡ QUICK START - 5 Minutes to Get Running!

Follow these simple steps to get your quiz app working in 5 minutes.

---

## 🚀 Step 1: Open Terminal

**Mac/Linux:**
- Press `Cmd + Space` (Mac) or `Ctrl + Alt + T` (Linux)
- Type "Terminal" and press Enter

**Windows:**
- Press `Windows Key + R`
- Type `cmd` and press Enter

---

## 📂 Step 2: Go to Your Project Folder

**Copy and paste this into terminal:**

```bash
cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project
```

Press Enter.

---

## 🐍 Step 3: Start the Server

**Type this in terminal:**

```bash
python3 server.py
```

Press Enter.

**You should see:**
```
🚀 EduQuiz Server running on http://localhost:8080
```

✅ **Keep this terminal window open!** Don't close it.

---

## 🌐 Step 4: Open in Browser

1. Open **Chrome** or **Firefox** (any browser)
2. In the address bar, type:
   ```
   http://localhost:8080/app.html
   ```
3. Press Enter

You should see the app! 🎉

---

## 🔑 Step 5: Get API Key (Free!)

1. Go to: **https://openrouter.ai/keys**
2. Sign up (use Google/GitHub - it's fast!)
3. Click **"Create Key"**
4. **Copy the key** (long text starting with `sk-or-v1-...`)

---

## 💾 Step 6: Enter API Key in App

1. In the app (browser), click **"API Key"** in the left sidebar
2. **Paste your key** in the box
3. Click **"Save & Continue"**

Done! ✅

---

## 🎯 Step 7: Make Your First Quiz!

1. Click **"AI Studio"** in sidebar
2. In the big text box, type:
   ```
   Python is a programming language. It uses indentation. 
   Variables don't need type declarations.
   ```
3. Click the purple **"Generate Quiz"** button
4. Wait 10-20 seconds...
5. **Your quiz appears!** Answer the questions! 🎉

---

## ✅ That's It!

You're ready to use the app!

**To use it again later:**
1. Open terminal
2. Go to project folder (Step 2)
3. Run `python3 server.py` (Step 3)
4. Open browser to `http://localhost:8080/app.html` (Step 4)

---

## ❌ Common Problems

**"python3: command not found"**
→ Try: `python server.py` (without the "3")

**"Port 8080 already in use"**
→ Close other programs, or restart your computer

**"Network Error" when generating quiz**
→ Make sure the server is running (Step 3) - check terminal!

**"Invalid API Key"**
→ Get a new key from https://openrouter.ai/keys and paste it again

---

## 📝 Example: What to Type in Terminal

Here's exactly what your terminal should look like:

```bash
$ cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project
$ python3 server.py
🚀 EduQuiz Server running on http://localhost:8080
Use this server instead of 'python3 -m http.server'
```

**Leave this running!** Open a NEW terminal window if you need to type other commands.

---

## 🎓 Example: What to Type in the App

**In the text box (AI Studio), try this:**

```
Machine Learning is a subset of artificial intelligence. 
It uses algorithms to learn from data. 
Neural networks are inspired by the human brain. 
Deep learning uses multiple layers of neurons.
```

Then click **"Generate Quiz"** and you'll get questions about Machine Learning!

---

**Need more help?** See `SETUP_GUIDE.md` for detailed instructions!
