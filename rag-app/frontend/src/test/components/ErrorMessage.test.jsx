/**
 * Unit tests for ErrorMessage component
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ErrorMessage from '../../components/ErrorMessage'

describe('ErrorMessage', () => {
  const mockOnRetry = vi.fn()
  const mockOnDismiss = vi.fn()

  const defaultProps = {
    message: 'Test error message',
    type: 'error',
    onRetry: mockOnRetry,
    onDismiss: mockOnDismiss
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render error message', () => {
    render(<ErrorMessage {...defaultProps} />)

    expect(screen.getByText('Test error message')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('should render with different error types', () => {
    const { rerender } = render(<ErrorMessage {...defaultProps} type="error" />)
    expect(screen.getByRole('alert')).toHaveClass('bg-red-50', 'border-red-200')

    rerender(<ErrorMessage {...defaultProps} type="warning" />)
    expect(screen.getByRole('alert')).toHaveClass('bg-yellow-50', 'border-yellow-200')

    rerender(<ErrorMessage {...defaultProps} type="info" />)
    expect(screen.getByRole('alert')).toHaveClass('bg-blue-50', 'border-blue-200')
  })

  it('should render retry button when onRetry is provided', () => {
    render(<ErrorMessage {...defaultProps} />)

    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
  })

  it('should not render retry button when onRetry is not provided', () => {
    render(<ErrorMessage {...defaultProps} onRetry={undefined} />)

    expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument()
  })

  it('should render dismiss button when onDismiss is provided', () => {
    render(<ErrorMessage {...defaultProps} />)

    expect(screen.getByRole('button', { name: /dismiss/i })).toBeInTheDocument()
  })

  it('should not render dismiss button when onDismiss is not provided', () => {
    render(<ErrorMessage {...defaultProps} onDismiss={undefined} />)

    expect(screen.queryByRole('button', { name: /dismiss/i })).not.toBeInTheDocument()
  })

  it('should call onRetry when retry button is clicked', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const retryButton = screen.getByRole('button', { name: /retry/i })
    await user.click(retryButton)

    expect(mockOnRetry).toHaveBeenCalledTimes(1)
  })

  it('should call onDismiss when dismiss button is clicked', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const dismissButton = screen.getByRole('button', { name: /dismiss/i })
    await user.click(dismissButton)

    expect(mockOnDismiss).toHaveBeenCalledTimes(1)
  })

  it('should render error icon for error type', () => {
    render(<ErrorMessage {...defaultProps} type="error" />)

    expect(screen.getByTestId('error-icon')).toBeInTheDocument()
  })

  it('should render warning icon for warning type', () => {
    render(<ErrorMessage {...defaultProps} type="warning" />)

    expect(screen.getByTestId('warning-icon')).toBeInTheDocument()
  })

  it('should render info icon for info type', () => {
    render(<ErrorMessage {...defaultProps} type="info" />)

    expect(screen.getByTestId('info-icon')).toBeInTheDocument()
  })

  it('should handle long error messages', () => {
    const longMessage = 'A'.repeat(500)
    render(<ErrorMessage {...defaultProps} message={longMessage} />)

    expect(screen.getByText(longMessage)).toBeInTheDocument()
  })

  it('should handle special characters in error message', () => {
    const specialMessage = 'Error with special chars: @#$%^&*()_+{}|:"<>?[]\\;\',./'
    render(<ErrorMessage {...defaultProps} message={specialMessage} />)

    expect(screen.getByText(specialMessage)).toBeInTheDocument()
  })

  it('should handle HTML in error message safely', () => {
    const htmlMessage = 'Error with <script>alert("xss")</script> HTML'
    render(<ErrorMessage {...defaultProps} message={htmlMessage} />)

    // Should render as text, not execute HTML
    expect(screen.getByText(/Error with.*HTML/)).toBeInTheDocument()
    expect(screen.queryByText('xss')).not.toBeInTheDocument()
  })

  it('should handle empty error message', () => {
    render(<ErrorMessage {...defaultProps} message="" />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('')).toBeInTheDocument()
  })

  it('should handle undefined error message', () => {
    render(<ErrorMessage {...defaultProps} message={undefined} />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('should have proper accessibility attributes', () => {
    render(<ErrorMessage {...defaultProps} />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveAttribute('aria-live', 'polite')
    expect(alert).toHaveAttribute('aria-atomic', 'true')
  })

  it('should handle keyboard navigation', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const retryButton = screen.getByRole('button', { name: /retry/i })
    const dismissButton = screen.getByRole('button', { name: /dismiss/i })

    await user.tab()
    expect(retryButton).toHaveFocus()

    await user.tab()
    expect(dismissButton).toHaveFocus()
  })

  it('should handle Enter key on retry button', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const retryButton = screen.getByRole('button', { name: /retry/i })
    retryButton.focus()
    await user.keyboard('{Enter}')

    expect(mockOnRetry).toHaveBeenCalledTimes(1)
  })

  it('should handle Enter key on dismiss button', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const dismissButton = screen.getByRole('button', { name: /dismiss/i })
    dismissButton.focus()
    await user.keyboard('{Enter}')

    expect(mockOnDismiss).toHaveBeenCalledTimes(1)
  })

  it('should handle Space key on buttons', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const retryButton = screen.getByRole('button', { name: /retry/i })
    retryButton.focus()
    await user.keyboard(' ')

    expect(mockOnRetry).toHaveBeenCalledTimes(1)
  })

  it('should render with custom className', () => {
    render(<ErrorMessage {...defaultProps} className="custom-class" />)

    expect(screen.getByRole('alert')).toHaveClass('custom-class')
  })

  it('should render with custom title', () => {
    render(<ErrorMessage {...defaultProps} title="Custom Error Title" />)

    expect(screen.getByText('Custom Error Title')).toBeInTheDocument()
  })

  it('should render without title', () => {
    render(<ErrorMessage {...defaultProps} title={undefined} />)

    expect(screen.queryByText('Custom Error Title')).not.toBeInTheDocument()
  })

  it('should handle multiple retry clicks', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const retryButton = screen.getByRole('button', { name: /retry/i })
    
    await user.click(retryButton)
    await user.click(retryButton)
    await user.click(retryButton)

    expect(mockOnRetry).toHaveBeenCalledTimes(3)
  })

  it('should handle multiple dismiss clicks', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const dismissButton = screen.getByRole('button', { name: /dismiss/i })
    
    await user.click(dismissButton)
    await user.click(dismissButton)

    expect(mockOnDismiss).toHaveBeenCalledTimes(2)
  })

  it('should handle both retry and dismiss in sequence', async () => {
    const user = userEvent.setup()
    render(<ErrorMessage {...defaultProps} />)

    const retryButton = screen.getByRole('button', { name: /retry/i })
    const dismissButton = screen.getByRole('button', { name: /dismiss/i })
    
    await user.click(retryButton)
    await user.click(dismissButton)

    expect(mockOnRetry).toHaveBeenCalledTimes(1)
    expect(mockOnDismiss).toHaveBeenCalledTimes(1)
  })

  it('should render with different severity levels', () => {
    const { rerender } = render(<ErrorMessage {...defaultProps} severity="low" />)
    expect(screen.getByRole('alert')).toHaveClass('border-yellow-200')

    rerender(<ErrorMessage {...defaultProps} severity="medium" />)
    expect(screen.getByRole('alert')).toHaveClass('border-orange-200')

    rerender(<ErrorMessage {...defaultProps} severity="high" />)
    expect(screen.getByRole('alert')).toHaveClass('border-red-200')
  })

  it('should handle error with details', () => {
    const errorWithDetails = {
      message: 'Main error message',
      details: 'Additional error details',
      code: 'ERR_001'
    }
    
    render(<ErrorMessage {...defaultProps} message={errorWithDetails.message} details={errorWithDetails.details} code={errorWithDetails.code} />)

    expect(screen.getByText('Main error message')).toBeInTheDocument()
    expect(screen.getByText('Additional error details')).toBeInTheDocument()
    expect(screen.getByText('ERR_001')).toBeInTheDocument()
  })

  it('should handle error with timestamp', () => {
    const timestamp = '2024-01-01T12:00:00Z'
    render(<ErrorMessage {...defaultProps} timestamp={timestamp} />)

    expect(screen.getByText(/2024-01-01/)).toBeInTheDocument()
  })
})
