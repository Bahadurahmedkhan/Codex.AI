# Cortex RAG Application - Troubleshooting Guide

## Connection Issues - "Refuse to Connect with Host"

### Common Causes and Solutions:

#### 1. Missing Hugging Face API Token
**Problem**: Backend fails to start due to missing API token
**Solution**: 
- Create `backend/.env` file with your Hugging Face API token
- Get your token from: https://huggingface.co/settings/tokens
- Add: `HUGGINGFACEHUB_API_TOKEN=your_token_here`

#### 2. Servers Not Running
**Problem**: Neither backend nor frontend servers are running
**Solution**: 
- Use the new `start-servers.bat` script to start both servers
- Or start them individually:
  - Backend: Run `start-backend.bat`
  - Frontend: Run `start-frontend.bat`

#### 3. Port Conflicts
**Problem**: Ports 8000 or 5173 are already in use
**Solution**:
- Check what's using the ports: `netstat -an | findstr :8000`
- Kill conflicting processes or change ports in configuration

#### 4. CORS Issues
**Problem**: Frontend can't connect to backend due to CORS
**Solution**: 
- Backend CORS is configured for localhost:5173
- Make sure frontend runs on the correct port

#### 5. Firewall/Network Issues
**Problem**: Windows Firewall blocking connections
**Solution**:
- Allow Python and Node.js through Windows Firewall
- Or temporarily disable firewall for testing

### Quick Fix Steps:

1. **Check if .env exists**: Look for `backend/.env` file
2. **Start servers**: Run `start-servers.bat`
3. **Check ports**: Verify servers are running on correct ports
4. **Test connection**: Open http://localhost:8000 in browser
5. **Check console**: Look for error messages in server windows

### Testing Commands:

```bash
# Check if backend is running
curl http://localhost:8000/health

# Check if frontend is running
curl http://localhost:5173

# Check what's using ports
netstat -an | findstr :8000
netstat -an | findstr :5173
```

### Server URLs:
- Backend API: http://localhost:8000
- Frontend App: http://localhost:5173
- Backend Health: http://localhost:8000/health
