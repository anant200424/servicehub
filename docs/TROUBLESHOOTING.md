# ServiceHub Troubleshooting & Operational Diagnostics

## 1. Diagnostics & Health Check

The backend exposes an enterprise health check endpoint:
```http
GET http://localhost:5000/health
```
Returns JSON containing:
- MongoDB connection status (`connected`)
- Qdrant connection status (`connected`) and vector collection count
- Embedding pipeline status (`ready`, 384 dimensions)
- Memory usage and uptime

---

## 2. Common Issues & Solutions

### 1. Qdrant Connection Refused (`ECONNREFUSED 127.0.0.1:6333`)
- **Symptom**: Ingestion or vector search fails with connection refused error.
- **Cause**: Qdrant daemon is not running on port 6333.
- **Resolution**:
  ```powershell
  cd c:\Users\Admin\Desktop\service\backend
  .\qdrant.exe
  ```
  Ensure Qdrant logs show `Qdrant HTTP listening on 127.0.0.1:6333`.

### 2. Ollama Unavailable / Offline
- **Symptom**: Chat answers state "Ollama unavailable. Utilizing direct verified context grounding."
- **Expected Behavior**: ServiceHub does NOT crash. The system automatically utilizes extractive chunk grounding, citing the highest-scoring verified document chunk.
- **Resolution**: Start Ollama with `ollama run qwen3:4b` if conversational generative mode is desired.

### 3. Microphone Permission Denied in Web Browser
- **Symptom**: Chatbot shows "Microphone access was denied. Please allow microphone permissions or use text input."
- **Expected Behavior**: Text input remains 100% operational.
- **Resolution**: Click the lock/tune icon in the browser address bar, set **Microphone** to "Allow", and reload.

### 4. "Action Token Expired or Not Found"
- **Symptom**: User clicks `[ Confirm Booking ]` after more than 15 minutes, or clicks it twice.
- **Expected Behavior**: Single-use replay protection prevents duplicate bookings. The assistant politely asks the user to restart the booking request.

### 5. Port 5000 Already in Use
- **Symptom**: `EADDRINUSE: address already in use :::5000`
- **Resolution**: Identify and terminate the occupying process:
  ```powershell
  Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | Stop-Process -Force
  ```
