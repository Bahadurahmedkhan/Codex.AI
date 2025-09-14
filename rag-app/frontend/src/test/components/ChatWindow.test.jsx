/**
 * Unit tests for ChatWindow component
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import ChatWindow from '../../components/ChatWindow'

// Mock ChatMessage component
vi.mock('../../components/ChatMessage', () => ({
  default: ({ message }) => (
    <div data-testid={`chat-message-${message.id || 'default'}`}>
      {message.content}
    </div>
  )
}))

describe('ChatWindow', () => {
  const mockHistory = [
    {
      id: '1',
      content: 'Hello, how are you?',
      type: 'user',
      timestamp: '2024-01-01T12:00:00'
    },
    {
      id: '2',
      content: 'I am doing well, thank you!',
      type: 'assistant',
      timestamp: '2024-01-01T12:00:01'
    }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render chat messages from history', () => {
    render(<ChatWindow history={mockHistory} />)

    expect(screen.getByTestId('chat-message-1')).toBeInTheDocument()
    expect(screen.getByTestId('chat-message-2')).toBeInTheDocument()
    expect(screen.getByText('Hello, how are you?')).toBeInTheDocument()
    expect(screen.getByText('I am doing well, thank you!')).toBeInTheDocument()
  })

  it('should render empty history without errors', () => {
    render(<ChatWindow history={[]} />)

    // Should not crash and should render the container
    const chatWindow = document.querySelector('.flex-grow.p-4.md\\:p-6.space-y-8.overflow-y-auto')
    expect(chatWindow).toBeInTheDocument()
  })

  it('should render single message', () => {
    const singleMessage = [mockHistory[0]]
    render(<ChatWindow history={singleMessage} />)

    expect(screen.getByTestId('chat-message-1')).toBeInTheDocument()
    expect(screen.getByText('Hello, how are you?')).toBeInTheDocument()
    expect(screen.queryByText('I am doing well, thank you!')).not.toBeInTheDocument()
  })

  it('should render multiple messages in order', () => {
    const multipleMessages = [
      ...mockHistory,
      {
        id: '3',
        content: 'What can you help me with?',
        type: 'user',
        timestamp: '2024-01-01T12:00:02'
      },
      {
        id: '4',
        content: 'I can help you with various tasks!',
        type: 'assistant',
        timestamp: '2024-01-01T12:00:03'
      }
    ]

    render(<ChatWindow history={multipleMessages} />)

    expect(screen.getByTestId('chat-message-1')).toBeInTheDocument()
    expect(screen.getByTestId('chat-message-2')).toBeInTheDocument()
    expect(screen.getByTestId('chat-message-3')).toBeInTheDocument()
    expect(screen.getByTestId('chat-message-4')).toBeInTheDocument()
  })

  it('should have correct CSS classes for styling', () => {
    render(<ChatWindow history={mockHistory} />)

    const chatWindow = document.querySelector('.flex-grow.p-4.md\\:p-6.space-y-8.overflow-y-auto')
    expect(chatWindow).toBeInTheDocument()
    expect(chatWindow).toHaveClass('flex-grow')
    expect(chatWindow).toHaveClass('p-4')
    expect(chatWindow).toHaveClass('md:p-6')
    expect(chatWindow).toHaveClass('space-y-8')
    expect(chatWindow).toHaveClass('overflow-y-auto')
  })

  it('should handle messages without id', () => {
    const messagesWithoutId = [
      {
        content: 'Message without ID',
        type: 'user',
        timestamp: '2024-01-01T12:00:00'
      }
    ]

    render(<ChatWindow history={messagesWithoutId} />)

    expect(screen.getByTestId('chat-message-default')).toBeInTheDocument()
    expect(screen.getByText('Message without ID')).toBeInTheDocument()
  })

  it('should handle null or undefined history gracefully', () => {
    // Test with null
    expect(() => render(<ChatWindow history={null} />)).not.toThrow()
    
    // Test with undefined
    expect(() => render(<ChatWindow history={undefined} />)).not.toThrow()
  })

  it('should handle malformed message objects', () => {
    const malformedMessages = [
      {
        id: '1',
        // Missing content
        type: 'user',
        timestamp: '2024-01-01T12:00:00'
      },
      {
        // Missing id
        content: 'Valid message',
        type: 'assistant',
        timestamp: '2024-01-01T12:00:01'
      }
    ]

    expect(() => render(<ChatWindow history={malformedMessages} />)).not.toThrow()
  })

  it('should render with different message types', () => {
    const mixedMessages = [
      {
        id: '1',
        content: 'User message',
        type: 'user',
        timestamp: '2024-01-01T12:00:00'
      },
      {
        id: '2',
        content: 'Assistant message',
        type: 'assistant',
        timestamp: '2024-01-01T12:00:01'
      },
      {
        id: '3',
        content: 'System message',
        type: 'system',
        timestamp: '2024-01-01T12:00:02'
      }
    ]

    render(<ChatWindow history={mixedMessages} />)

    expect(screen.getByText('User message')).toBeInTheDocument()
    expect(screen.getByText('Assistant message')).toBeInTheDocument()
    expect(screen.getByText('System message')).toBeInTheDocument()
  })

  it('should handle very long message content', () => {
    const longMessage = 'A'.repeat(1000)
    const longMessages = [
      {
        id: '1',
        content: longMessage,
        type: 'user',
        timestamp: '2024-01-01T12:00:00'
      }
    ]

    render(<ChatWindow history={longMessages} />)

    expect(screen.getByText(longMessage)).toBeInTheDocument()
  })

  it('should handle special characters in messages', () => {
    const specialMessages = [
      {
        id: '1',
        content: 'Hello! @#$%^&*()_+{}|:"<>?[]\\;\',./',
        type: 'user',
        timestamp: '2024-01-01T12:00:00'
      },
      {
        id: '2',
        content: 'Emoji test: 😀🎉🚀',
        type: 'assistant',
        timestamp: '2024-01-01T12:00:01'
      }
    ]

    render(<ChatWindow history={specialMessages} />)

    expect(screen.getByText('Hello! @#$%^&*()_+{}|:"<>?[]\\;\',./')).toBeInTheDocument()
    expect(screen.getByText('Emoji test: 😀🎉🚀')).toBeInTheDocument()
  })
})
