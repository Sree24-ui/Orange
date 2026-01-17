# 💻 Terminal Examples - Copy & Paste Ready!

This file shows you EXACTLY what to type in your terminal, with examples of what you'll see.

---

## 📍 Example 1: Opening Terminal and Navigating

### What you'll see:
```
Your-Computer:~ username$ 
```

### What to type:
```bash
cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project
```

### What you'll see after:
```
Your-Computer:project username$ 
```
(Notice it now says "project" - you're in the right folder!)

---

## 🚀 Example 2: Starting the Server

### What to type:
```bash
python3 server.py
```

### What you'll see (SUCCESS):
```
🚀 EduQuiz Server running on http://localhost:8080
Use this server instead of 'python3 -m http.server'
```

✅ **This is good!** The server is running. Leave this terminal open.

---

## ❌ Example 3: If Python is Not Found

### What you might see:
```
bash: python3: command not found
```

### What to try instead:
```bash
python server.py
```

(Without the "3")

---

## ❌ Example 4: If Port is Already in Use

### What you might see:
```
OSError: [Errno 48] Address already in use
```

### What to do:
1. Find what's using port 8080:
   ```bash
   lsof -i :8080
   ```
2. Kill that process, or
3. Change the port in `server.py` (line 8) to `8081` or `3000`

---

## ✅ Example 5: Complete Successful Startup

Here's what a complete successful startup looks like:

```bash
Your-Computer:~ username$ cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project
Your-Computer:project username$ python3 server.py
🚀 EduQuiz Server running on http://localhost:8080
Use this server instead of 'python3 -m http.server'
```

**At this point:**
- ✅ Server is running
- ✅ Terminal is waiting (this is normal!)
- ✅ You can now open your browser

**Don't close this terminal!** Open a NEW terminal window if you need to type other commands.

---

## 🛑 Example 6: Stopping the Server

### When you're done using the app:

1. **Click on the terminal window** where the server is running
2. **Press:** `Ctrl + C` (Mac/Linux) or `Ctrl + C` (Windows)

### What you'll see:
```
🚀 EduQuiz Server running on http://localhost:8080
Use this server instead of 'python3 -m http.server'
^C
🛑 Server stopped.
Your-Computer:project username$ 
```

✅ Server is stopped. You can close the terminal now.

---

## 🔄 Example 7: Restarting After Changes

If you made changes to the code and want to restart:

```bash
# 1. Stop the server (Ctrl + C)
^C
🛑 Server stopped.

# 2. Start it again
Your-Computer:project username$ python3 server.py
🚀 EduQuiz Server running on http://localhost:8080
```

---

## 📋 Example 8: Checking if You're in the Right Folder

### What to type:
```bash
ls
```
(Mac/Linux) or
```bash
dir
```
(Windows)

### What you should see:
```
app.html
auth.html
index.html
server.py
package.json
js/
styles.css
README.md
...
```

✅ If you see these files, you're in the right place!

---

## 🐍 Example 9: Checking Python Version

### What to type:
```bash
python3 --version
```

### What you should see:
```
Python 3.8.5
```
or
```
Python 3.9.0
```
or any version 3.x.x

✅ Any version 3.x or higher is good!

---

## 💡 Pro Tips

1. **Copy & Paste**: You can copy commands from this file and paste them into terminal
   - Mac: `Cmd + C` to copy, `Cmd + V` to paste
   - Windows/Linux: `Ctrl + C` to copy, `Ctrl + V` to paste

2. **Tab Completion**: Type part of a filename and press `Tab` - it will auto-complete!

3. **Up Arrow**: Press the up arrow key to see previous commands you typed

4. **Clear Screen**: Type `clear` and press Enter to clear the terminal screen

---

## 🎯 Quick Command Reference

| What you want to do | Command to type |
|---------------------|----------------|
| Go to project folder | `cd /Users/sreepadkulkarni/Desktop/Website/ASEP/0010/ASEP-Endsem-03/project` |
| Start server | `python3 server.py` |
| Stop server | `Ctrl + C` |
| Check Python version | `python3 --version` |
| List files | `ls` (Mac/Linux) or `dir` (Windows) |
| Clear screen | `clear` |

---

**Remember:** The server must be running for the app to work! Keep that terminal window open!
