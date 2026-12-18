import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

test('renders Clean India home page first and navigates to login when Login is clicked', async () => {
  window.history.pushState({}, '', '/');
  render(<App />);
  const brandHeading = await screen.findByText(/^CLEAN INDIA$/i);
  expect(brandHeading).toBeInTheDocument();

  const loginLink = screen.getByRole('link', { name: /^Login$/i });
  expect(loginLink).toBeInTheDocument();

  fireEvent.click(loginLink);
  const welcomeHeading = await screen.findByText(/Welcome Back!/i);
  expect(welcomeHeading).toBeInTheDocument();
});
