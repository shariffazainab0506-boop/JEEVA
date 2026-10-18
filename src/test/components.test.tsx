import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { DisclaimerBanner } from '../components/layout/DisclaimerBanner';
import { EmptyState } from '../components/common/EmptyState';
import { Navbar } from '../components/layout/Navbar';
import { AuthProvider } from '../context/AuthContext';
import { Droplet } from 'lucide-react';

describe('Healthcare UI Components', () => {
  it('renders DisclaimerBanner with mandatory non-affiliation notice and helpline 112', () => {
    render(<DisclaimerBanner />);
    expect(screen.getByText(/Service Limitations & Emergency Notice/i)).toBeInTheDocument();
    expect(screen.getByText(/No hospital is currently affiliated/i)).toBeInTheDocument();
    expect(screen.getByText(/112/i)).toBeInTheDocument();
  });

  it('renders EmptyState without fake statistics or fabricated data', () => {
    render(
      <EmptyState
        icon={Droplet}
        title="Zero Stock Available"
        description="No participating hospital currently provides live stock data."
        actionText="Post Emergency Request"
        onAction={() => {}}
      />
    );
    expect(screen.getByText('Zero Stock Available')).toBeInTheDocument();
    expect(screen.getByText(/No participating hospital currently provides live stock data/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Post Emergency Request/i })).toBeInTheDocument();
  });

  it('renders Navbar with JEEVA brand and tagline "Every Drop. Every Life."', () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(screen.getByText('JEEVA')).toBeInTheDocument();
    expect(screen.getByText('Every Drop. Every Life.')).toBeInTheDocument();
    expect(screen.getByText('Donor Directory')).toBeInTheDocument();
    expect(screen.getByText('Blood Availability')).toBeInTheDocument();
  });
});
