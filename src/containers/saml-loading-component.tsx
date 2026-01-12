/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from 'src/hooks/use-auth';

export const LoadingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithSAML } = useAuth() as any;

  useEffect(() => {
    (async () => {
      const token = searchParams.get('token');
      const username = searchParams.get('email');

      if (token) {
        try {
          await loginWithSAML(username, token);
          navigate('/dashboard'); // Navigate after successful login
        } catch (error) {
          console.error('Login failed:', error);
          navigate('/'); // Redirect to login on failure
        }
      } else {
        console.error('Missing token');
        navigate('/'); // Redirect to login if token is missing
      }
    })();
  }, [searchParams, navigate]);

  return <div>Loading, please wait...</div>;
};
