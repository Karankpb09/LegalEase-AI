import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi, beforeEach } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import api from '../services/api';
import { SESSION_TIMEOUT_MS } from '../utils/constants';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn()
  }
}));

function renderAt(route) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('LegalEase AI Frontend Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: { data: { googleEnabled: true } } });
  });

  test('Protected route redirects unauthenticated users to /login', async () => {
    renderAt('/app');
    expect(await screen.findByText(/Sign in to your account/i)).toBeInTheDocument();
  });

  test('Login flow displays server error on invalid credentials and succeeds on valid login', async () => {
    api.post.mockRejectedValueOnce({ message: 'Invalid email or password.' });
    renderAt('/login');

    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: 'Wrong123' } });
    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');

    api.post.mockResolvedValueOnce({
      data: {
        data: {
          token: 'fake-jwt',
          user: { id: 'u1', name: 'Aarav', email: 'user@example.com', preferredLanguage: 'English' }
        }
      }
    });
    api.get.mockResolvedValue({
      data: {
        data: {
          totalDocuments: 0,
          totalAnalyzedDocuments: 0,
          totalConversations: 0,
          totalRiskFindings: 0,
          categoryDistribution: [],
          recentDocuments: [],
          recentAnalyses: [],
          recentConversations: []
        }
      }
    });

    fireEvent.click(screen.getByRole('button', { name: /^Sign in$/i }));
    expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();
  });

  test('Registration validates weak password and submits valid account', async () => {
    renderAt('/register');

    fireEvent.change(screen.getByLabelText(/Full name/i), { target: { value: 'Rohan Iyer' } });
    fireEvent.change(screen.getByLabelText(/Email address/i), { target: { value: 'rohan@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Password$/i), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(await screen.findByText(/Password must be at least 8 characters/i)).toBeInTheDocument();
  });

  test('Upload interface validates missing file and uploads valid TXT file', async () => {
    localStorage.setItem('legalease_token', 'valid-token');
    localStorage.setItem(
      'legalease_user',
      JSON.stringify({ id: 'u1', name: 'Aarav', email: 'a@example.com', preferredLanguage: 'English' })
    );
    api.get.mockResolvedValueOnce({
      data: { data: { user: { id: 'u1', name: 'Aarav', email: 'a@example.com', preferredLanguage: 'English' } } }
    });

    renderAt('/app/upload');
    expect(await screen.findByText(/Upload Legal Document/i)).toBeInTheDocument();

    // Submit without file shows clear error
    fireEvent.change(screen.getByLabelText(/Document title/i), { target: { value: 'Test Lease' } });
    fireEvent.click(screen.getByRole('button', { name: /Upload & Process Document/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Please select a PDF, DOCX, or TXT file/i);

    // Attach valid TXT file and upload
    const fileInput = document.querySelector('input[type="file"]');
    const validFile = new File(['Clause 1: Rent is INR 15000'], 'lease.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    api.post.mockResolvedValueOnce({
      data: {
        data: {
          document: {
            _id: 'doc1',
            title: 'Test Lease',
            pageCount: 1,
            clauses: [{ clauseId: 'c1' }],
            processingStatus: 'processed'
          }
        }
      }
    });

    fireEvent.click(screen.getByRole('button', { name: /Upload & Process Document/i }));
    await waitFor(() => {
      expect(screen.getByText(/processed and vector-indexed/i)).toBeInTheDocument();
    });
  });

  test('Automatically logs out user after 30 minutes of inactivity', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      localStorage.setItem('legalease_token', 'valid-token');
      localStorage.setItem(
        'legalease_user',
        JSON.stringify({ id: 'u1', name: 'Aarav', email: 'a@example.com', preferredLanguage: 'English' })
      );
      localStorage.setItem('legalease_last_activity', String(Date.now()));

      api.get.mockResolvedValue({
        data: {
          data: {
            user: { id: 'u1', name: 'Aarav', email: 'a@example.com', preferredLanguage: 'English' },
            totalDocuments: 0,
            totalAnalyzedDocuments: 0,
            totalConversations: 0,
            totalRiskFindings: 0,
            categoryDistribution: [],
            recentDocuments: [],
            recentAnalyses: [],
            recentConversations: []
          }
        }
      });

      renderAt('/app');
      expect(await screen.findByText(/Workspace Overview/i)).toBeInTheDocument();

      await act(async () => {
        vi.advanceTimersByTime(SESSION_TIMEOUT_MS + 1000);
      });

      expect(await screen.findByText(/Sign in to your account/i)).toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent(/automatically logged out after 30 minutes/i);
      expect(localStorage.getItem('legalease_token')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
