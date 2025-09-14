/**
 * Unit tests for ChatInput component
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ChatInput from '../../components/ChatInput'

describe('ChatInput', () => {
  const mockOnSendMessage = vi.fn()
  const mockOnFileUpload = vi.fn()

  const defaultProps = {
    onSendMessage: mockOnSendMessage,
    onFileUpload: mockOnFileUpload,
    isLoading: false,
    disabled: false
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render input field and send button', () => {
    render(<ChatInput {...defaultProps} />)

    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument()
  })

  it('should render file upload button', () => {
    render(<ChatInput {...defaultProps} />)

    const fileInput = screen.getByLabelText(/upload file/i)
    expect(fileInput).toBeInTheDocument()
    expect(fileInput).toHaveAttribute('type', 'file')
    expect(fileInput).toHaveAttribute('accept', '.pdf')
  })

  it('should call onSendMessage when send button is clicked', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(input, 'Hello, world!')
    await user.click(sendButton)

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello, world!')
  })

  it('should call onSendMessage when Enter key is pressed', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'Hello, world!')
    await user.keyboard('{Enter}')

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello, world!')
  })

  it('should not send empty messages', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.click(sendButton)

    expect(mockOnSendMessage).not.toHaveBeenCalled()
  })

  it('should not send messages with only whitespace', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(input, '   ')
    await user.click(sendButton)

    expect(mockOnSendMessage).not.toHaveBeenCalled()
  })

  it('should clear input after sending message', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(input, 'Hello, world!')
    await user.click(sendButton)

    expect(input.value).toBe('')
  })

  it('should handle file upload', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    expect(mockOnFileUpload).toHaveBeenCalledWith(file)
  })

  it('should disable input when loading', () => {
    render(<ChatInput {...defaultProps} isLoading={true} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    expect(input).toBeDisabled()
    expect(sendButton).toBeDisabled()
  })

  it('should disable input when disabled prop is true', () => {
    render(<ChatInput {...defaultProps} disabled={true} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    expect(input).toBeDisabled()
    expect(sendButton).toBeDisabled()
  })

  it('should show loading state on send button', () => {
    render(<ChatInput {...defaultProps} isLoading={true} />)

    const sendButton = screen.getByRole('button', { name: /send/i })
    expect(sendButton).toHaveTextContent(/sending/i)
  })

  it('should handle Shift+Enter to add new line', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'Line 1')
    await user.keyboard('{Shift>}{Enter}{/Shift}')
    await user.type(input, 'Line 2')

    expect(input.value).toBe('Line 1\nLine 2')
  })

  it('should handle Enter without Shift to send message', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    await user.type(input, 'Hello, world!')
    await user.keyboard('{Enter}')

    expect(mockOnSendMessage).toHaveBeenCalledWith('Hello, world!')
  })

  it('should limit input length', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const longMessage = 'A'.repeat(1001) // Assuming 1000 char limit

    await user.type(input, longMessage)

    // Should be limited to 1000 characters
    expect(input.value.length).toBeLessThanOrEqual(1000)
  })

  it('should handle special characters in input', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const specialMessage = 'Hello! @#$%^&*()_+{}|:"<>?[]\\;\',./'

    await user.type(input, specialMessage)
    await user.keyboard('{Enter}')

    expect(mockOnSendMessage).toHaveBeenCalledWith(specialMessage)
  })

  it('should handle emoji in input', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const emojiMessage = 'Hello! 😀🎉🚀'

    await user.type(input, emojiMessage)
    await user.keyboard('{Enter}')

    expect(mockOnSendMessage).toHaveBeenCalledWith(emojiMessage)
  })

  it('should handle multiple file uploads', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const file1 = new File(['content1'], 'test1.pdf', { type: 'application/pdf' })
    const file2 = new File(['content2'], 'test2.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, [file1, file2])

    expect(mockOnFileUpload).toHaveBeenCalledTimes(2)
    expect(mockOnFileUpload).toHaveBeenNthCalledWith(1, file1)
    expect(mockOnFileUpload).toHaveBeenNthCalledWith(2, file2)
  })

  it('should handle file upload errors gracefully', async () => {
    const user = userEvent.setup()
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    render(<ChatInput {...defaultProps} />)

    const fileInput = screen.getByLabelText(/upload file/i)
    
    // Simulate file upload error
    fireEvent.change(fileInput, { target: { files: null } })

    expect(mockOnFileUpload).not.toHaveBeenCalled()
    
    consoleSpy.mockRestore()
  })

  it('should have proper accessibility attributes', () => {
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })
    const fileInput = screen.getByLabelText(/upload file/i)

    expect(input).toHaveAttribute('placeholder')
    expect(input).toHaveAttribute('aria-label')
    expect(sendButton).toHaveAttribute('type', 'button')
    expect(fileInput).toHaveAttribute('aria-label')
  })

  it('should handle rapid successive sends', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(input, 'Message 1')
    await user.click(sendButton)
    await user.type(input, 'Message 2')
    await user.click(sendButton)

    expect(mockOnSendMessage).toHaveBeenCalledTimes(2)
    expect(mockOnSendMessage).toHaveBeenNthCalledWith(1, 'Message 1')
    expect(mockOnSendMessage).toHaveBeenNthCalledWith(2, 'Message 2')
  })

  it('should maintain focus after sending message', async () => {
    const user = userEvent.setup()
    render(<ChatInput {...defaultProps} />)

    const input = screen.getByRole('textbox')
    const sendButton = screen.getByRole('button', { name: /send/i })

    await user.type(input, 'Hello, world!')
    await user.click(sendButton)

    // Input should still be focused after sending
    expect(input).toHaveFocus()
  })
})
