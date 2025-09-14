# Testing Guide for RAG Application

This guide provides comprehensive information about the testing strategy and implementation for the RAG Application.

## Overview

The RAG Application includes a comprehensive testing suite with:
- **Backend Unit Tests**: Testing individual functions and API endpoints
- **Frontend Unit Tests**: Testing React components and services
- **Integration Tests**: Testing frontend-backend interactions
- **Performance Tests**: Testing load handling and response times

## Test Structure

### Backend Tests (`rag-app/backend/tests/`)

#### Unit Tests
- `test_api_endpoints.py` - Tests for all API endpoints
- `test_llm_functions.py` - Tests for LLM and embedding functions
- `test_models.py` - Tests for Pydantic models
- `conftest.py` - Test configuration and fixtures

#### Integration Tests
- `test_integration.py` - Complete flow testing from upload to chat
- `test_performance.py` - Performance and load testing

### Frontend Tests (`rag-app/frontend/src/test/`)

#### Unit Tests
- `api.test.js` - API service function tests
- `components/` - Component-specific tests
  - `ChatWindow.test.jsx`
  - `ChatInput.test.jsx`
  - `FileUpload.test.jsx`
  - `ErrorMessage.test.jsx`

#### Integration Tests
- `integration/chat-flow.test.jsx` - Complete chat flow testing
- `integration/api-integration.test.js` - API integration testing

## Running Tests

### Prerequisites

1. **Backend Dependencies**:
   ```bash
   cd rag-app/backend
   pip install -r requirements-test.txt
   ```

2. **Frontend Dependencies**:
   ```bash
   cd rag-app/frontend
   npm install --save-dev @testing-library/react @testing-library/jest-dom @testing-library/user-event jest jest-environment-jsdom vitest @vitest/ui jsdom msw axios-mock-adapter
   ```

### Running All Tests

#### Windows
```bash
run-tests.bat
```

#### Linux/Mac
```bash
chmod +x run-tests.sh
./run-tests.sh
```

### Running Individual Test Suites

#### Backend Tests
```bash
cd rag-app/backend

# Run all tests
pytest tests/ -v

# Run specific test file
pytest tests/test_api_endpoints.py -v

# Run with coverage
pytest tests/ --cov=. --cov-report=html

# Run integration tests only
pytest tests/test_integration.py -v

# Run performance tests only
pytest tests/test_performance.py -v
```

#### Frontend Tests
```bash
cd rag-app/frontend

# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm run test src/test/api.test.js
```

## Test Categories

### 1. Unit Tests

#### Backend Unit Tests
- **API Endpoints**: Test all HTTP endpoints with various inputs
- **LLM Functions**: Test embedding and LLM initialization
- **Models**: Test Pydantic model validation
- **Error Handling**: Test exception handling and error responses

#### Frontend Unit Tests
- **Components**: Test React component rendering and behavior
- **API Service**: Test API service functions and error handling
- **User Interactions**: Test user input handling and form submissions

### 2. Integration Tests

#### Backend Integration Tests
- **Complete Flow**: Test document upload → processing → chat flow
- **Session Management**: Test session handling across requests
- **Concurrent Operations**: Test handling of multiple simultaneous requests
- **Data Persistence**: Test vectorstore persistence and retrieval

#### Frontend Integration Tests
- **Chat Flow**: Test complete user journey from file upload to chat
- **API Integration**: Test real HTTP calls with mock server
- **Error Scenarios**: Test error handling in real scenarios
- **Loading States**: Test loading and error state management

### 3. Performance Tests

#### Backend Performance Tests
- **Response Times**: Test API response times under normal load
- **Concurrent Load**: Test handling of multiple simultaneous requests
- **Memory Usage**: Test memory usage with large documents
- **Scalability**: Test system behavior under increasing load

## Test Configuration

### Backend Configuration (`pytest.ini`)
```ini
[tool:pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = 
    --verbose
    --tb=short
    --strict-markers
    --disable-warnings
    --cov=.
    --cov-report=html
    --cov-report=term-missing
    --cov-fail-under=80
asyncio_mode = auto
markers =
    unit: Unit tests
    integration: Integration tests
    slow: Slow running tests
    api: API endpoint tests
    llm: LLM related tests
    vectorstore: Vectorstore related tests
```

### Frontend Configuration (`vitest.config.js`)
```javascript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.config.js',
        'dist/'
      ]
    }
  }
})
```

## Mocking Strategy

### Backend Mocking
- **LLM Models**: Mock HuggingFace models to avoid API calls
- **Vectorstore**: Mock ChromaDB operations
- **File Operations**: Mock file system operations
- **External APIs**: Mock external service calls

### Frontend Mocking
- **API Calls**: Mock HTTP requests using MSW (Mock Service Worker)
- **Components**: Mock child components for isolated testing
- **Browser APIs**: Mock browser-specific APIs like localStorage

## Test Data

### Sample Files
- **PDF Content**: Mock PDF files for upload testing
- **Chat Messages**: Sample messages for chat testing
- **Error Responses**: Mock error responses for error handling tests

### Test Fixtures
- **Database State**: Mock database states for different scenarios
- **User Sessions**: Mock user sessions for session testing
- **File Uploads**: Mock file upload scenarios

## Coverage Requirements

### Backend Coverage
- **Minimum Coverage**: 80%
- **Critical Paths**: 100% coverage for API endpoints
- **Error Handling**: 100% coverage for exception handlers

### Frontend Coverage
- **Component Coverage**: 90% for all components
- **Service Coverage**: 100% for API service functions
- **User Interaction Coverage**: 95% for user interaction flows

## Continuous Integration

### Test Automation
- **Pre-commit Hooks**: Run tests before commits
- **CI Pipeline**: Run full test suite on pull requests
- **Coverage Reports**: Generate and track coverage reports

### Test Reports
- **HTML Reports**: Detailed test reports with coverage
- **JUnit Reports**: CI-compatible test reports
- **Coverage Reports**: Coverage analysis and trends

## Troubleshooting

### Common Issues

#### Backend Test Issues
1. **Import Errors**: Ensure all dependencies are installed
2. **Mock Failures**: Check mock configurations and return values
3. **Async Issues**: Use proper async/await patterns

#### Frontend Test Issues
1. **Component Rendering**: Check component imports and props
2. **Mock Server**: Ensure MSW server is properly configured
3. **User Events**: Use proper user event simulation

### Debugging Tips
1. **Verbose Output**: Use `-v` flag for detailed test output
2. **Single Test**: Run individual tests for debugging
3. **Mock Verification**: Check mock call counts and arguments
4. **Console Logs**: Use console.log for debugging test flow

## Best Practices

### Test Writing
1. **Arrange-Act-Assert**: Follow AAA pattern for test structure
2. **Descriptive Names**: Use clear, descriptive test names
3. **Single Responsibility**: Each test should test one thing
4. **Independent Tests**: Tests should not depend on each other

### Test Maintenance
1. **Regular Updates**: Keep tests updated with code changes
2. **Refactoring**: Refactor tests when refactoring code
3. **Documentation**: Document complex test scenarios
4. **Performance**: Monitor test execution time

### Test Data Management
1. **Isolated Data**: Use isolated test data for each test
2. **Cleanup**: Clean up test data after each test
3. **Realistic Data**: Use realistic test data when possible
4. **Edge Cases**: Test edge cases and boundary conditions

## Future Enhancements

### Planned Improvements
1. **E2E Tests**: Add end-to-end testing with Playwright
2. **Visual Regression**: Add visual regression testing
3. **Load Testing**: Add comprehensive load testing
4. **Security Testing**: Add security-focused tests

### Test Metrics
1. **Test Coverage**: Track and improve test coverage
2. **Test Performance**: Monitor test execution time
3. **Test Reliability**: Track test flakiness and reliability
4. **Test Maintenance**: Monitor test maintenance effort

## Conclusion

This comprehensive testing strategy ensures the RAG Application is reliable, performant, and maintainable. The combination of unit tests, integration tests, and performance tests provides confidence in the application's functionality and behavior under various conditions.

For questions or issues with testing, please refer to the troubleshooting section or contact the development team.
