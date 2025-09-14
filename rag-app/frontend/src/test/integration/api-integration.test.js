/**
 * Integration tests for API service with real HTTP calls
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import { apiService, ERROR_TYPES } from '../../services/api'

// Mock server for API calls
const server = setupServer(
  rest.get('http://localhost:8000/health', (req, res, ctx) => {
    return res(ctx.json({
      status: 'healthy',
      vectorstore_ready: true,
      embeddings_ready: true,
      llm_ready: true,
      timestamp: '2024-01-01T12:00:00'
    }))
  }),
  rest.post('http://localhost:8000/upload', (req, res, ctx) => {
    return res(ctx.json({
      filename: 'test.pdf',
      upload_time: '2024-01-01T12:00:00',
      status: 'processed'
    }))
  }),
  rest.post('http://localhost:8000/chat', (req, res, ctx) => {
    return res(ctx.json({
      response: 'This is a test response from the AI.',
      session_id: 'test-session-123',
      sources: ['test.pdf']
    }))
  }),
  rest.get('http://localhost:8000/documents', (req, res, ctx) => {
    return res(ctx.json({
      documents: ['test.pdf', 'document2.pdf']
    }))
  }),
  rest.delete('http://localhost:8000/documents', (req, res, ctx) => {
    return res(ctx.json({
      message: 'All documents cleared successfully'
    }))
  })
)

describe('API Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  beforeAll(() => {
    server.listen()
  })

  afterEach(() => {
    server.resetHandlers()
  })

  afterAll(() => {
    server.close()
  })

  describe('Health Check Integration', () => {
    it('should successfully check health status', async () => {
      const result = await apiService.healthCheck()

      expect(result).toEqual({
        status: 'healthy',
        vectorstore_ready: true,
        embeddings_ready: true,
        llm_ready: true,
        timestamp: '2024-01-01T12:00:00'
      })
    })

    it('should handle health check with unhealthy status', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.json({
            status: 'unhealthy',
            vectorstore_ready: false,
            embeddings_ready: false,
            llm_ready: false,
            timestamp: '2024-01-01T12:00:00'
          }))
        })
      )

      const result = await apiService.healthCheck()

      expect(result.status).toBe('unhealthy')
      expect(result.vectorstore_ready).toBe(false)
      expect(result.embeddings_ready).toBe(false)
      expect(result.llm_ready).toBe(false)
    })

    it('should handle health check server error', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({
            detail: 'Internal server error'
          }))
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'server',
        message: 'Internal server error',
        status: 500
      })
    })
  })

  describe('Document Upload Integration', () => {
    it('should successfully upload a document', async () => {
      const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
      
      const result = await apiService.uploadDocument(file)

      expect(result).toEqual({
        filename: 'test.pdf',
        upload_time: '2024-01-01T12:00:00',
        status: 'processed'
      })
    })

    it('should handle upload with file too large error', async () => {
      server.use(
        rest.post('http://localhost:8000/upload', (req, res, ctx) => {
          return res(ctx.status(413), ctx.json({
            detail: 'File too large. Maximum size is 50MB'
          }))
        })
      )

      const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
      
      await expect(apiService.uploadDocument(file)).rejects.toMatchObject({
        type: 'validation',
        message: 'File too large. Maximum size is 50MB',
        status: 413
      })
    })

    it('should handle upload with invalid file type error', async () => {
      server.use(
        rest.post('http://localhost:8000/upload', (req, res, ctx) => {
          return res(ctx.status(400), ctx.json({
            detail: 'Only PDF files are supported'
          }))
        })
      )

      const file = new File(['test content'], 'test.txt', { type: 'text/plain' })
      
      await expect(apiService.uploadDocument(file)).rejects.toMatchObject({
        type: 'validation',
        message: 'Only PDF files are supported',
        status: 400
      })
    })

    it('should handle upload with empty file error', async () => {
      server.use(
        rest.post('http://localhost:8000/upload', (req, res, ctx) => {
          return res(ctx.status(400), ctx.json({
            detail: 'File is empty'
          }))
        })
      )

      const file = new File([], 'empty.pdf', { type: 'application/pdf' })
      
      await expect(apiService.uploadDocument(file)).rejects.toMatchObject({
        type: 'validation',
        message: 'File is empty',
        status: 400
      })
    })

    it('should handle upload timeout', async () => {
      server.use(
        rest.post('http://localhost:8000/upload', (req, res, ctx) => {
          return res(ctx.delay(35000)) // Longer than timeout
        })
      )

      const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
      
      await expect(apiService.uploadDocument(file)).rejects.toMatchObject({
        type: 'timeout',
        message: 'Request timed out. Please try again.'
      })
    })
  })

  describe('Chat Integration', () => {
    it('should successfully send a chat message', async () => {
      const result = await apiService.sendMessage('Hello, how are you?')

      expect(result).toEqual({
        response: 'This is a test response from the AI.',
        session_id: 'test-session-123',
        sources: ['test.pdf']
      })
    })

    it('should send message with session ID', async () => {
      const result = await apiService.sendMessage('Hello', 'custom-session-123')

      expect(result.session_id).toBe('test-session-123')
      expect(result.response).toBe('This is a test response from the AI.')
    })

    it('should handle chat with no documents uploaded', async () => {
      server.use(
        rest.post('http://localhost:8000/chat', (req, res, ctx) => {
          return res(ctx.status(400), ctx.json({
            detail: 'No documents uploaded yet. Please upload a PDF first.'
          }))
        })
      )

      await expect(apiService.sendMessage('Hello')).rejects.toMatchObject({
        type: 'validation',
        message: 'No documents uploaded yet. Please upload a PDF first.',
        status: 400
      })
    })

    it('should handle chat with empty message', async () => {
      server.use(
        rest.post('http://localhost:8000/chat', (req, res, ctx) => {
          return res(ctx.status(400), ctx.json({
            detail: 'Message cannot be empty'
          }))
        })
      )

      await expect(apiService.sendMessage('')).rejects.toMatchObject({
        type: 'validation',
        message: 'Message cannot be empty',
        status: 400
      })
    })

    it('should handle chat with message too long', async () => {
      server.use(
        rest.post('http://localhost:8000/chat', (req, res, ctx) => {
          return res(ctx.status(400), ctx.json({
            detail: 'Message too long. Maximum length is 1000 characters'
          }))
        })
      )

      await expect(apiService.sendMessage('A'.repeat(1001))).rejects.toMatchObject({
        type: 'validation',
        message: 'Message too long. Maximum length is 1000 characters',
        status: 400
      })
    })

    it('should handle chat with LLM not available', async () => {
      server.use(
        rest.post('http://localhost:8000/chat', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({
            detail: 'LLM not available. Please ensure your Hugging Face API token is valid and the model is accessible.'
          }))
        })
      )

      await expect(apiService.sendMessage('Hello')).rejects.toMatchObject({
        type: 'server',
        message: 'LLM not available. Please ensure your Hugging Face API token is valid and the model is accessible.',
        status: 500
      })
    })

    it('should handle chat timeout', async () => {
      server.use(
        rest.post('http://localhost:8000/chat', (req, res, ctx) => {
          return res(ctx.delay(35000)) // Longer than timeout
        })
      )

      await expect(apiService.sendMessage('Hello')).rejects.toMatchObject({
        type: 'timeout',
        message: 'Request timed out. Please try again.'
      })
    })
  })

  describe('Document Management Integration', () => {
    it('should successfully list documents', async () => {
      const result = await apiService.listDocuments()

      expect(result).toEqual({
        documents: ['test.pdf', 'document2.pdf']
      })
    })

    it('should handle empty document list', async () => {
      server.use(
        rest.get('http://localhost:8000/documents', (req, res, ctx) => {
          return res(ctx.json({
            documents: []
          }))
        })
      )

      const result = await apiService.listDocuments()

      expect(result.documents).toEqual([])
    })

    it('should handle document listing error', async () => {
      server.use(
        rest.get('http://localhost:8000/documents', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({
            detail: 'Error retrieving document list'
          }))
        })
      )

      await expect(apiService.listDocuments()).rejects.toMatchObject({
        type: 'server',
        message: 'Error retrieving document list',
        status: 500
      })
    })

    it('should successfully clear documents', async () => {
      const result = await apiService.clearDocuments()

      expect(result).toEqual({
        message: 'All documents cleared successfully'
      })
    })

    it('should handle document clearing error', async () => {
      server.use(
        rest.delete('http://localhost:8000/documents', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({
            detail: 'Error clearing documents: Permission denied'
          }))
        })
      )

      await expect(apiService.clearDocuments()).rejects.toMatchObject({
        type: 'server',
        message: 'Error clearing documents: Permission denied',
        status: 500
      })
    })
  })

  describe('Network Error Handling', () => {
    it('should handle network connection errors', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res.networkError('Failed to connect')
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'network',
        message: 'Cannot connect to server. Please check your connection.'
      })
    })

    it('should handle server unavailable errors', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.status(503), ctx.json({
            detail: 'Service temporarily unavailable'
          }))
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'server',
        message: 'Server temporarily unavailable',
        status: 503
      })
    })

    it('should handle authentication errors', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.status(401), ctx.json({
            detail: 'Unauthorized'
          }))
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'authentication',
        message: 'Authentication required',
        status: 401
      })
    })

    it('should handle authorization errors', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.status(403), ctx.json({
            detail: 'Forbidden'
          }))
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'authorization',
        message: 'Access denied',
        status: 403
      })
    })

    it('should handle not found errors', async () => {
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.status(404), ctx.json({
            detail: 'Not found'
          }))
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'not_found',
        message: 'Resource not found',
        status: 404
      })
    })
  })

  describe('Concurrent Request Handling', () => {
    it('should handle multiple concurrent health checks', async () => {
      const promises = Array(5).fill().map(() => apiService.healthCheck())
      const results = await Promise.all(promises)

      expect(results).toHaveLength(5)
      results.forEach(result => {
        expect(result.status).toBe('healthy')
      })
    })

    it('should handle multiple concurrent chat requests', async () => {
      const promises = Array(3).fill().map((_, i) => 
        apiService.sendMessage(`Message ${i}`)
      )
      const results = await Promise.all(promises)

      expect(results).toHaveLength(3)
      results.forEach(result => {
        expect(result.response).toBe('This is a test response from the AI.')
        expect(result.session_id).toBe('test-session-123')
      })
    })

    it('should handle mixed concurrent requests', async () => {
      const promises = [
        apiService.healthCheck(),
        apiService.sendMessage('Hello'),
        apiService.listDocuments(),
        apiService.healthCheck(),
        apiService.sendMessage('World')
      ]

      const results = await Promise.all(promises)

      expect(results).toHaveLength(5)
      expect(results[0].status).toBe('healthy') // health check
      expect(results[1].response).toBe('This is a test response from the AI.') // chat
      expect(results[2].documents).toEqual(['test.pdf', 'document2.pdf']) // list
      expect(results[3].status).toBe('healthy') // health check
      expect(results[4].response).toBe('This is a test response from the AI.') // chat
    })
  })

  describe('Request/Response Interceptors', () => {
    it('should log request and response information', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

      await apiService.healthCheck()

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('API Request: GET /health')
      )
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('API Response: 200 /health')
      )

      consoleSpy.mockRestore()
    })

    it('should log error information', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      server.use(
        rest.get('http://localhost:8000/health', (req, res, ctx) => {
          return res(ctx.status(500), ctx.json({
            detail: 'Internal server error'
          }))
        })
      )

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'server',
        message: 'Internal server error',
        status: 500
      })

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('API Response Error:')
      )

      consoleSpy.mockRestore()
    })
  })
})
