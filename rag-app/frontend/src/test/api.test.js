/**
 * Unit tests for API service functions
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import { apiService, ERROR_TYPES } from '../services/api'

// Mock axios
vi.mock('axios')
const mockedAxios = vi.mocked(axios)

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('healthCheck', () => {
    it('should return health data on successful request', async () => {
      const mockHealthData = {
        status: 'healthy',
        vectorstore_ready: true,
        embeddings_ready: true,
        llm_ready: true,
        timestamp: '2024-01-01T12:00:00'
      }

      mockedAxios.get.mockResolvedValue({ data: mockHealthData })

      const result = await apiService.healthCheck()

      expect(mockedAxios.get).toHaveBeenCalledWith('/health')
      expect(result).toEqual(mockHealthData)
    })

    it('should handle health check errors', async () => {
      const mockError = {
        response: {
          status: 500,
          data: { detail: 'Server error' }
        }
      }

      mockedAxios.get.mockRejectedValue(mockError)

      await expect(apiService.healthCheck()).rejects.toMatchObject({
        type: 'server',
        message: 'Server error',
        status: 500
      })
    })
  })

  describe('uploadDocument', () => {
    it('should upload document successfully', async () => {
      const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
      const mockResponse = {
        filename: 'test.pdf',
        upload_time: '2024-01-01T12:00:00',
        status: 'processed'
      }

      mockedAxios.post.mockResolvedValue({ data: mockResponse })

      const result = await apiService.uploadDocument(mockFile)

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/upload',
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 60000
        }
      )
      expect(result).toEqual(mockResponse)
    })

    it('should handle upload errors', async () => {
      const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
      const mockError = {
        response: {
          status: 413,
          data: { detail: 'File too large' }
        }
      }

      mockedAxios.post.mockRejectedValue(mockError)

      await expect(apiService.uploadDocument(mockFile)).rejects.toMatchObject({
        type: 'validation',
        message: 'File too large',
        status: 413
      })
    })

    it('should handle network errors during upload', async () => {
      const mockFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
      const mockError = {
        request: {},
        message: 'Network Error'
      }

      mockedAxios.post.mockRejectedValue(mockError)

      await expect(apiService.uploadDocument(mockFile)).rejects.toMatchObject({
        type: 'network',
        message: 'Cannot connect to server. Please check your connection.'
      })
    })
  })

  describe('sendMessage', () => {
    it('should send message successfully', async () => {
      const mockMessage = 'Hello, how are you?'
      const mockSessionId = 'session-123'
      const mockResponse = {
        response: 'I am doing well, thank you!',
        session_id: mockSessionId,
        sources: ['document1.pdf']
      }

      mockedAxios.post.mockResolvedValue({ data: mockResponse })

      const result = await apiService.sendMessage(mockMessage, mockSessionId)

      expect(mockedAxios.post).toHaveBeenCalledWith('/chat', {
        message: mockMessage,
        session_id: mockSessionId
      })
      expect(result).toEqual(mockResponse)
    })

    it('should send message without session ID', async () => {
      const mockMessage = 'Hello, how are you?'
      const mockResponse = {
        response: 'I am doing well, thank you!',
        session_id: 'new-session-id',
        sources: []
      }

      mockedAxios.post.mockResolvedValue({ data: mockResponse })

      const result = await apiService.sendMessage(mockMessage)

      expect(mockedAxios.post).toHaveBeenCalledWith('/chat', {
        message: mockMessage,
        session_id: null
      })
      expect(result).toEqual(mockResponse)
    })

    it('should handle chat errors', async () => {
      const mockMessage = 'Hello, how are you?'
      const mockError = {
        response: {
          status: 400,
          data: { detail: 'No documents uploaded yet' }
        }
      }

      mockedAxios.post.mockRejectedValue(mockError)

      await expect(apiService.sendMessage(mockMessage)).rejects.toMatchObject({
        type: 'validation',
        message: 'No documents uploaded yet',
        status: 400
      })
    })

    it('should handle timeout errors', async () => {
      const mockMessage = 'Hello, how are you?'
      const mockError = {
        code: 'ECONNABORTED',
        message: 'timeout of 30000ms exceeded'
      }

      mockedAxios.post.mockRejectedValue(mockError)

      await expect(apiService.sendMessage(mockMessage)).rejects.toMatchObject({
        type: 'timeout',
        message: 'Request timed out. Please try again.'
      })
    })
  })

  describe('listDocuments', () => {
    it('should list documents successfully', async () => {
      const mockResponse = {
        documents: ['document1.pdf', 'document2.pdf']
      }

      mockedAxios.get.mockResolvedValue({ data: mockResponse })

      const result = await apiService.listDocuments()

      expect(mockedAxios.get).toHaveBeenCalledWith('/documents')
      expect(result).toEqual(mockResponse)
    })

    it('should handle empty document list', async () => {
      const mockResponse = {
        documents: []
      }

      mockedAxios.get.mockResolvedValue({ data: mockResponse })

      const result = await apiService.listDocuments()

      expect(result).toEqual(mockResponse)
    })

    it('should handle list documents errors', async () => {
      const mockError = {
        response: {
          status: 500,
          data: { detail: 'Server error' }
        }
      }

      mockedAxios.get.mockRejectedValue(mockError)

      await expect(apiService.listDocuments()).rejects.toMatchObject({
        type: 'server',
        message: 'Server error',
        status: 500
      })
    })
  })

  describe('clearDocuments', () => {
    it('should clear documents successfully', async () => {
      const mockResponse = {
        message: 'All documents cleared successfully'
      }

      mockedAxios.delete.mockResolvedValue({ data: mockResponse })

      const result = await apiService.clearDocuments()

      expect(mockedAxios.delete).toHaveBeenCalledWith('/documents')
      expect(result).toEqual(mockResponse)
    })

    it('should handle clear documents errors', async () => {
      const mockError = {
        response: {
          status: 500,
          data: { detail: 'Failed to clear documents' }
        }
      }

      mockedAxios.delete.mockRejectedValue(mockError)

      await expect(apiService.clearDocuments()).rejects.toMatchObject({
        type: 'server',
        message: 'Failed to clear documents',
        status: 500
      })
    })
  })
})

describe('Error Handling', () => {
  it('should handle 400 Bad Request errors', async () => {
    const mockError = {
      response: {
        status: 400,
        data: { detail: 'Invalid request' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'validation',
      message: 'Invalid request',
      status: 400
    })
  })

  it('should handle 401 Unauthorized errors', async () => {
    const mockError = {
      response: {
        status: 401,
        data: { detail: 'Unauthorized' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'authentication',
      message: 'Authentication required',
      status: 401
    })
  })

  it('should handle 403 Forbidden errors', async () => {
    const mockError = {
      response: {
        status: 403,
        data: { detail: 'Forbidden' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'authorization',
      message: 'Access denied',
      status: 403
    })
  })

  it('should handle 404 Not Found errors', async () => {
    const mockError = {
      response: {
        status: 404,
        data: { detail: 'Not found' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'not_found',
      message: 'Resource not found',
      status: 404
    })
  })

  it('should handle 422 Validation errors', async () => {
    const mockError = {
      response: {
        status: 422,
        data: { detail: 'Validation error' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'validation',
      message: 'Invalid data provided',
      status: 422
    })
  })

  it('should handle 500 Internal Server errors', async () => {
    const mockError = {
      response: {
        status: 500,
        data: { detail: 'Internal server error' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'server',
      message: 'Internal server error',
      status: 500
    })
  })

  it('should handle 502/503/504 Server errors', async () => {
    const mockError = {
      response: {
        status: 503,
        data: { detail: 'Service unavailable' }
      }
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'server',
      message: 'Server temporarily unavailable',
      status: 503
    })
  })

  it('should handle network errors', async () => {
    const mockError = {
      request: {},
      message: 'Network Error'
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'network',
      message: 'Cannot connect to server. Please check your connection.'
    })
  })

  it('should handle unknown errors', async () => {
    const mockError = {
      message: 'Unknown error'
    }

    mockedAxios.get.mockRejectedValue(mockError)

    await expect(apiService.healthCheck()).rejects.toMatchObject({
      type: 'unknown',
      message: 'Unknown error'
    })
  })
})

describe('ERROR_TYPES', () => {
  it('should export all error types', () => {
    expect(ERROR_TYPES.NETWORK).toBe('network')
    expect(ERROR_TYPES.VALIDATION).toBe('validation')
    expect(ERROR_TYPES.SERVER).toBe('server')
    expect(ERROR_TYPES.TIMEOUT).toBe('timeout')
    expect(ERROR_TYPES.AUTHENTICATION).toBe('authentication')
    expect(ERROR_TYPES.AUTHORIZATION).toBe('authorization')
    expect(ERROR_TYPES.NOT_FOUND).toBe('not_found')
    expect(ERROR_TYPES.UNKNOWN).toBe('unknown')
  })
})
