// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { useRouter } from 'next/router';

import { useUser } from 'interface';
import ConfirmEmail from 'pages/perfil/confirmar-email/[token]';

vi.mock('next/router', () => ({
  useRouter: vi.fn(),
}));

vi.mock('interface', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useUser: vi.fn() };
});

// Stub the full app layout and the canvas animation, which are unrelated to this page.
vi.mock('@/TabNewsUI', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    DefaultLayout: ({ children }) => children,
    Confetti: () => null,
  };
});

const CONNECTION_ERROR = 'Não foi possível se conectar ao TabNews. Por favor, verifique sua conexão.';

describe('pages > perfil > confirmar-email > [token]', () => {
  const fetchUser = vi.fn();

  beforeEach(() => {
    fetchUser.mockClear();
    useRouter.mockReturnValue({ query: { token: 'valid-token' } });
    useUser.mockReturnValue({ fetchUser });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should show the loading message while the token is not available yet', () => {
    useRouter.mockReturnValue({ query: {} });
    vi.stubGlobal('fetch', vi.fn());

    render(<ConfirmEmail />);

    expect(screen.getByText('Verificando Token de Alteração de Email...')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('should show the success message and update the user after the confirmation', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 200, json: () => Promise.resolve({}) }));

    render(<ConfirmEmail />);

    expect(await screen.findByText('Seu email foi alterado com sucesso!')).toBeInTheDocument();
    expect(fetchUser).toHaveBeenCalledOnce();
  });

  it('should show the message returned by the API when the confirmation fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 404,
        json: () => Promise.resolve({ message: 'O token expirou.', error_id: 'some-error-id' }),
      }),
    );

    render(<ConfirmEmail />);

    expect(await screen.findByText('O token expirou.')).toBeInTheDocument();
    expect(fetchUser).not.toHaveBeenCalled();
  });

  it('should show a connection error message when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    render(<ConfirmEmail />);

    expect(await screen.findByText(CONNECTION_ERROR)).toBeInTheDocument();
  });

  it('should show an error message when the response is not a valid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 504,
        statusText: '',
        json: () => Promise.reject(new SyntaxError('Unexpected token')),
      }),
    );

    render(<ConfirmEmail />);

    expect(await screen.findByText(CONNECTION_ERROR)).toBeInTheDocument();
  });
});
