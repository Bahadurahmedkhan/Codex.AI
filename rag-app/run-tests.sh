#!/bin/bash

echo "========================================"
echo "RAG Application Test Runner"
echo "========================================"
echo

echo "Starting Backend Tests..."
echo "-------------------------"
cd rag-app/backend
echo "Installing test dependencies..."
pip install -r requirements-test.txt
echo
echo "Running backend unit tests..."
pytest tests/ -v --tb=short
echo
echo "Running backend integration tests..."
pytest tests/test_integration.py -v --tb=short
echo
echo "Running backend performance tests..."
pytest tests/test_performance.py -v --tb=short
echo

echo "Starting Frontend Tests..."
echo "-------------------------"
cd ../frontend
echo "Installing test dependencies..."
npm install --save-dev @testing-library/react @testing-library/jest-dom @testing-library/user-event jest jest-environment-jsdom vitest @vitest/ui jsdom msw axios-mock-adapter
echo
echo "Running frontend unit tests..."
npm run test
echo
echo "Running frontend integration tests..."
npm run test -- --run src/test/integration/
echo

echo "========================================"
echo "All tests completed!"
echo "========================================"
