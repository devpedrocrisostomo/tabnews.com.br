import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { Confetti, DefaultLayout, Flash, Link } from '@/TabNewsUI';
import { createErrorMessage } from 'interface';

import classes from './token.module.css';

export default function ActiveUser() {
  const router = useRouter();
  const { token } = router.query;

  const [globalMessage, setGlobalMessage] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleActivateUser = async (token) => {
    try {
      setIsLoading(true);

      const response = await fetch(`/api/v1/activation`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token_id: token,
        }),
      });

      if (response.status === 200) {
        setIsSuccess(true);
        setGlobalMessage('Sua conta foi ativada com sucesso!');

        return;
      }

      const responseBody = await response.json();
      setGlobalMessage(createErrorMessage(responseBody));
      setIsSuccess(false);
    } catch (error) {
      setGlobalMessage('Não foi possível se conectar ao TabNews. Por favor, verifique sua conexão.');
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleActivateUser(token);
    }
  }, [token]);

  return (
    <>
      {isSuccess && <Confetti />}
      <DefaultLayout containerWidth="medium" metadata={{ title: 'Ativar cadastro' }}>
        <div className={classes.Wrapper}>
          {isLoading ? (
            <Flash variant="default">Verificando Token de Ativação...</Flash>
          ) : (
            <Flash variant={isSuccess ? 'success' : 'danger'}>
              {globalMessage}
              {isSuccess && (
                <>
                  {' '}
                  Agora você já pode <Link href="/login">entrar na sua conta</Link>.
                </>
              )}
            </Flash>
          )}
        </div>
      </DefaultLayout>
    </>
  );
}
