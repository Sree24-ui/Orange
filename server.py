import http.server
import socketserver
import json
import urllib.request
import urllib.error
import sys

PORT = 8080

class AIProxyHandler(http.server.SimpleHTTPRequestHandler):
    def _set_cors_headers(self):
        """Set CORS headers for all responses"""
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Max-Age', '3600')
    
    def do_GET(self):
        """Handle GET requests with CORS"""
        super().do_GET()
    
    def do_POST(self):
        # Handle the /generate route for AI requests
        if self.path == '/generate':
            try:
                content_len = int(self.headers.get('Content-Length', 0))
                post_body = self.rfile.read(content_len)
                data = json.loads(post_body.decode('utf-8'))
                
                prompt = data.get('prompt')
                api_key = data.get('apiKey')
                
                if not prompt or not api_key:
                    self.send_response(400)
                    self._set_cors_headers()
                    self.end_headers()
                    self.wfile.write(json.dumps({"error": "Missing prompt or apiKey"}).encode('utf-8'))
                    return

                # Target API: OpenRouter (Mistral)
                target_url = "https://openrouter.ai/api/v1/chat/completions"
                
                headers = {
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                }
                
                # OpenRouter / OpenAI Chat Completion Format
                payload = {
                    "model": "mistralai/mistral-7b-instruct:free",
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "temperature": 0.7,
                    "max_tokens": 2000
                }
                
                # Create an unverified SSL context to bypass "CERTIFICATE_VERIFY_FAILED" errors on macOS
                import ssl
                ctx = ssl.create_default_context()
                ctx.check_hostname = False
                ctx.verify_mode = ssl.CERT_NONE

                # Make the request to OpenRouter from Python (No CORS!)
                req = urllib.request.Request(target_url, data=json.dumps(payload).encode('utf-8'), headers=headers, method='POST')
                
                with urllib.request.urlopen(req, context=ctx, timeout=60) as f:
                    response_data = f.read()
                    self.send_response(200)
                    self._set_cors_headers()
                    self.send_header('Content-type', 'application/json')
                    self.end_headers()
                    self.wfile.write(response_data)
                    print("✅ AI Request Successful")
                    
            except urllib.error.HTTPError as e:
                error_body = e.read().decode('utf-8')
                print(f"❌ AI Request Failed: {e.code} {e.reason}")
                print(f"Response: {error_body}")
                self.send_response(e.code)
                self._set_cors_headers()
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(error_body.encode('utf-8'))
            except json.JSONDecodeError as e:
                print(f"❌ JSON Decode Error: {str(e)}")
                self.send_response(400)
                self._set_cors_headers()
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Invalid JSON in request"}).encode('utf-8'))
            except Exception as e:
                print(f"❌ Server Error: {str(e)}")
                import traceback
                traceback.print_exc()
                self.send_response(500)
                self._set_cors_headers()
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
        else:
            # Default behavior for other paths (serve files)
            super().do_POST()

    def do_OPTIONS(self):
        # Handle CORS preflight
        self.send_response(200)
        self._set_cors_headers()
        self.end_headers()

print(f"🚀 EduQuiz Server running on http://localhost:{PORT}")
print("Use this server instead of 'python3 -m http.server'")

with socketserver.TCPServer(("", PORT), AIProxyHandler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped.")
