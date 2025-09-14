/**
 * Unit tests for FileUpload component
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FileUpload from '../../components/FileUpload'

describe('FileUpload', () => {
  const mockOnFileSelect = vi.fn()
  const mockOnUpload = vi.fn()

  const defaultProps = {
    onFileSelect: mockOnFileSelect,
    onUpload: mockOnUpload,
    isLoading: false,
    disabled: false
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render file upload interface', () => {
    render(<FileUpload {...defaultProps} />)

    expect(screen.getByText(/upload a pdf file/i)).toBeInTheDocument()
    expect(screen.getByText(/drag and drop/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /choose file/i })).toBeInTheDocument()
  })

  it('should render hidden file input', () => {
    render(<FileUpload {...defaultProps} />)

    const fileInput = screen.getByLabelText(/upload file/i)
    expect(fileInput).toBeInTheDocument()
    expect(fileInput).toHaveAttribute('type', 'file')
    expect(fileInput).toHaveAttribute('accept', '.pdf')
    expect(fileInput).toHaveClass('hidden')
  })

  it('should handle file selection', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    expect(mockOnFileSelect).toHaveBeenCalledWith(file)
  })

  it('should handle drag and drop', async () => {
    render(<FileUpload {...defaultProps} />)

    const dropZone = screen.getByText(/drag and drop/i).closest('div')
    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })

    fireEvent.dragOver(dropZone, {
      dataTransfer: {
        files: [file]
      }
    })

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [file]
      }
    })

    expect(mockOnFileSelect).toHaveBeenCalledWith(file)
  })

  it('should show drag over state', () => {
    render(<FileUpload {...defaultProps} />)

    const dropZone = screen.getByText(/drag and drop/i).closest('div')

    fireEvent.dragOver(dropZone)

    // Should add drag over styling
    expect(dropZone).toHaveClass('border-blue-500', 'bg-blue-50')
  })

  it('should handle drag leave', () => {
    render(<FileUpload {...defaultProps} />)

    const dropZone = screen.getByText(/drag and drop/i).closest('div')

    fireEvent.dragOver(dropZone)
    fireEvent.dragLeave(dropZone)

    // Should remove drag over styling
    expect(dropZone).not.toHaveClass('border-blue-500', 'bg-blue-50')
  })

  it('should prevent default drag behaviors', () => {
    render(<FileUpload {...defaultProps} />)

    const dropZone = screen.getByText(/drag and drop/i).closest('div')
    const preventDefault = vi.fn()

    fireEvent.dragOver(dropZone, { preventDefault })
    fireEvent.dragEnter(dropZone, { preventDefault })
    fireEvent.drop(dropZone, { preventDefault })

    expect(preventDefault).toHaveBeenCalledTimes(3)
  })

  it('should show selected file name', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    expect(screen.getByText('test.pdf')).toBeInTheDocument()
    expect(screen.getByText(/file selected/i)).toBeInTheDocument()
  })

  it('should show upload button when file is selected', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    expect(screen.getByRole('button', { name: /upload file/i })).toBeInTheDocument()
  })

  it('should call onUpload when upload button is clicked', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    const uploadButton = screen.getByRole('button', { name: /upload file/i })
    await user.click(uploadButton)

    expect(mockOnUpload).toHaveBeenCalledWith(file)
  })

  it('should show loading state', () => {
    render(<FileUpload {...defaultProps} isLoading={true} />)

    expect(screen.getByText(/uploading/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /uploading/i })).toBeDisabled()
  })

  it('should disable interface when disabled', () => {
    render(<FileUpload {...defaultProps} disabled={true} />)

    const chooseFileButton = screen.getByRole('button', { name: /choose file/i })
    const fileInput = screen.getByLabelText(/upload file/i)

    expect(chooseFileButton).toBeDisabled()
    expect(fileInput).toBeDisabled()
  })

  it('should handle file validation', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    // Try to upload non-PDF file
    const invalidFile = new File(['test content'], 'test.txt', { type: 'text/plain' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, invalidFile)

    // Should not call onFileSelect for invalid files
    expect(mockOnFileSelect).not.toHaveBeenCalled()
  })

  it('should handle multiple file selection', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file1 = new File(['content1'], 'test1.pdf', { type: 'application/pdf' })
    const file2 = new File(['content2'], 'test2.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, [file1, file2])

    // Should only select the first file
    expect(mockOnFileSelect).toHaveBeenCalledWith(file1)
  })

  it('should clear selected file', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    const clearButton = screen.getByRole('button', { name: /clear/i })
    await user.click(clearButton)

    expect(screen.queryByText('test.pdf')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /upload file/i })).not.toBeInTheDocument()
  })

  it('should handle file size validation', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    // Create a large file (simulate > 50MB)
    const largeFile = new File(['x'.repeat(51 * 1024 * 1024)], 'large.pdf', { 
      type: 'application/pdf' 
    })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, largeFile)

    // Should show error message for large files
    expect(screen.getByText(/file too large/i)).toBeInTheDocument()
    expect(mockOnFileSelect).not.toHaveBeenCalled()
  })

  it('should handle empty file', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, emptyFile)

    // Should show error message for empty files
    expect(screen.getByText(/file is empty/i)).toBeInTheDocument()
    expect(mockOnFileSelect).not.toHaveBeenCalled()
  })

  it('should show file size information', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    // Should show file size
    expect(screen.getByText(/size:/i)).toBeInTheDocument()
  })

  it('should handle drag and drop with invalid files', () => {
    render(<FileUpload {...defaultProps} />)

    const dropZone = screen.getByText(/drag and drop/i).closest('div')
    const invalidFile = new File(['test content'], 'test.txt', { type: 'text/plain' })

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [invalidFile]
      }
    })

    // Should show error for invalid file type
    expect(screen.getByText(/only pdf files/i)).toBeInTheDocument()
    expect(mockOnFileSelect).not.toHaveBeenCalled()
  })

  it('should handle drag and drop with no files', () => {
    render(<FileUpload {...defaultProps} />)

    const dropZone = screen.getByText(/drag and drop/i).closest('div')

    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: []
      }
    })

    expect(mockOnFileSelect).not.toHaveBeenCalled()
  })

  it('should have proper accessibility attributes', () => {
    render(<FileUpload {...defaultProps} />)

    const fileInput = screen.getByLabelText(/upload file/i)
    const chooseFileButton = screen.getByRole('button', { name: /choose file/i })

    expect(fileInput).toHaveAttribute('accept', '.pdf')
    expect(chooseFileButton).toHaveAttribute('type', 'button')
  })

  it('should handle keyboard navigation', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const chooseFileButton = screen.getByRole('button', { name: /choose file/i })

    await user.tab()
    expect(chooseFileButton).toHaveFocus()

    await user.keyboard('{Enter}')
    // Should trigger file input click
  })

  it('should show progress indicator during upload', () => {
    render(<FileUpload {...defaultProps} isLoading={true} />)

    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('should handle upload success', async () => {
    const user = userEvent.setup()
    render(<FileUpload {...defaultProps} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    const uploadButton = screen.getByRole('button', { name: /upload file/i })
    await user.click(uploadButton)

    // Should show success message
    expect(screen.getByText(/upload successful/i)).toBeInTheDocument()
  })

  it('should handle upload error', async () => {
    const user = userEvent.setup()
    const mockOnUploadWithError = vi.fn().mockRejectedValue(new Error('Upload failed'))
    
    render(<FileUpload {...defaultProps} onUpload={mockOnUploadWithError} />)

    const file = new File(['test content'], 'test.pdf', { type: 'application/pdf' })
    const fileInput = screen.getByLabelText(/upload file/i)

    await user.upload(fileInput, file)

    const uploadButton = screen.getByRole('button', { name: /upload file/i })
    await user.click(uploadButton)

    await waitFor(() => {
      expect(screen.getByText(/upload failed/i)).toBeInTheDocument()
    })
  })
})
