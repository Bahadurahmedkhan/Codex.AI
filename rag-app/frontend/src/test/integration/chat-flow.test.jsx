/**
 * Integration tests for the complete chat flow
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { rest } from 'msw'
import { setupServer } from 'msw/node'
import App from '../../App'

// Mock the API service
vi.mock('../../services/api', () => ({
  apiService: {
    healthCheck: vi.fn(),
    uploadDocument: vi.fn(),
    sendMessage: vi.fn(),
    listDocuments: vi.fn(),
    clearDocuments: vi.fn()
  },
  ERROR_TYPES: {
    NETWORK: 'network',
    VALIDATION: 'validation',
    SERVER: 'server',
    TIMEOUT: 'timeout',
    AUTHENTICATION: 'authentication',
    AUTHORIZATION: 'authorization',
    NOT_FOUND: 'not_found',
    UNKNOWN: 'unknown'
  }
}))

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
      documents: ['test.pdf']
    }))
  }),
  rest.delete('http://localhost:8000/documents', (req, res, ctx) => {
    return res(ctx.json({
      message: 'All documents cleared successfully'
    }))
  })
)

describe('Chat Flow Integration Tests', () => {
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

  it('should complete full chat flow from file upload to chat', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Wait for app to load
    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Step 1: Upload a file
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    // Wait for upload to complete
    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })

    // Step 2: Send a chat message
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(chatInput, 'What is this document about?')
    await user.click(sendButton)

    // Wait for chat response
    await waitFor(() => {
      expect(screen.getByText('This is a test response from the AI.')).toBeInTheDocument()
    })

    // Verify the complete flow worked
    expect(screen.getByText('What is this document about?')).toBeInTheDocument()
    expect(screen.getByText('This is a test response from the AI.')).toBeInTheDocument()
  })

  it('should handle file upload error gracefully', async () => {
    const user = userEvent.setup()
    
    // Mock upload error
    server.use(
      rest.post('http://localhost:8000/upload', (req, res, ctx) => {
        return res(ctx.status(413), ctx.json({
          detail: 'File too large'
        }))
      })
    )

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Try to upload a file
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/file too large/i)).toBeInTheDocument()
    })
  })

  it('should handle chat error gracefully', async () => {
    const user = userEvent.setup()
    
    // Mock chat error
    server.use(
      rest.post('http://localhost:8000/chat', (req, res, ctx) => {
        return res(ctx.status(400), ctx.json({
          detail: 'No documents uploaded yet'
        }))
      })
    )

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Try to send a message without uploading a file
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(chatInput, 'Hello')
    await user.click(sendButton)

    // Should show error message
    await waitFor(() => {
      expect(screen.getByText(/no documents uploaded yet/i)).toBeInTheDocument()
    })
  })

  it('should handle network errors gracefully', async () => {
    const user = userEvent.setup()
    
    // Mock network error
    server.use(
      rest.get('http://localhost:8000/health', (req, res, ctx) => {
        return res.networkError('Failed to connect')
      })
    )

    render(<App />)

    // Should show network error
    await waitFor(() => {
      expect(screen.getByText(/cannot connect to server/i)).toBeInTheDocument()
    })
  })

  it('should handle multiple chat messages in sequence', async () => {
    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Upload a file first
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })

    // Send multiple messages
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    const messages = [
      'What is this document about?',
      'Can you summarize it?',
      'What are the key points?'
    ]

    for (const message of messages) {
      await user.type(chatInput, message)
      await user.click(sendButton)

      await waitFor(() => {
        expect(screen.getByText(message)).toBeInTheDocument()
      })

      await waitFor(() => {
        expect(screen.getByText('This is a test response from the AI.')).toBeInTheDocument()
      })
    }

    // Verify all messages are displayed
    messages.forEach(message => {
      expect(screen.getByText(message)).toBeInTheDocument()
    })
  })

  it('should handle session management correctly', async () => {
    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Upload a file
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })

    // Send a message
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(chatInput, 'Hello')
    await user.click(sendButton)

    await waitFor(() => {
      expect(screen.getByText('This is a test response from the AI.')).toBeInTheDocument()
    })

    // Send another message (should maintain session)
    await user.type(chatInput, 'How are you?')
    await user.click(sendButton)

    await waitFor(() => {
      expect(screen.getByText('How are you?')).toBeInTheDocument()
    })

    // Both messages should be in the chat history
    expect(screen.getByText('Hello')).toBeInTheDocument()
    expect(screen.getByText('How are you?')).toBeInTheDocument()
  })

  it('should handle file upload and chat with different file types', async () => {
    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Try to upload non-PDF file
    const invalidFile = new File(['test content'], 'test.txt', { type: 'text/plain' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, invalidFile)

    // Should show error for invalid file type
    await waitFor(() => {
      expect(screen.getByText(/only pdf files/i)).toBeInTheDocument()
    })

    // Upload valid PDF file
    const validFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    await user.upload(fileInput, validFile)

    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })

    // Send chat message
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(chatInput, 'What is in this document?')
    await user.click(sendButton)

    await waitFor(() => {
      expect(screen.getByText('This is a test response from the AI.')).toBeInTheDocument()
    })
  })

  it('should handle loading states correctly', async () => {
    const user = userEvent.setup()
    
    // Mock slow upload response
    server.use(
      rest.post('http://localhost:8000/upload', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.json({
          filename: 'test.pdf',
          upload_time: '2024-01-01T12:00:00',
          status: 'processed'
        }))
      })
    )

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Upload file
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    // Should show loading state
    expect(screen.getByText(/uploading/i)).toBeInTheDocument()

    // Wait for upload to complete
    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    }, { timeout: 2000 })
  })

  it('should handle chat with loading states', async () => {
    const user = userEvent.setup()
    
    // Mock slow chat response
    server.use(
      rest.post('http://localhost:8000/chat', (req, res, ctx) => {
        return res(ctx.delay(1000), ctx.json({
          response: 'This is a test response from the AI.',
          session_id: 'test-session-123',
          sources: ['test.pdf']
        }))
      })
    )

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Upload file first
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })

    // Send chat message
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(chatInput, 'Hello')
    await user.click(sendButton)

    // Should show loading state
    expect(screen.getByText(/sending/i)).toBeInTheDocument()

    // Wait for response
    await waitFor(() => {
      expect(screen.getByText('This is a test response from the AI.')).toBeInTheDocument()
    }, { timeout: 2000 })
  })

  it('should handle document clearing flow', async () => {
    const user = userEvent.setup()
    render(<App />)

    await waitFor(() => {
      expect(screen.getByText(/welcome to cortex/i)).toBeInTheDocument()
    })

    // Upload a file
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)
    
    await user.upload(fileInput, file)

    await waitFor(() => {
      expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
    })

    // Clear documents
    const clearButton = screen.getByRole('button', { name: /clear documents/i })
    await user.click(clearButton)

    // Should show confirmation
    await waitFor(() => {
      expect(screen.getByText(/all documents cleared successfully/i)).toBeInTheDocument()
    })

    // Try to send a message after clearing
    const chatInput = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(chatInput, 'Hello')
    await user.click(sendButton)

    // Should show error about no documents
    await waitFor(() => {
      expect(screen.getByText(/no documents uploaded yet/i)).toBeInTheDocument()
    })
  })
})
