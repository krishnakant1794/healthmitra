import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import Card from '../components/common/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { ArrowRightCircleIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { FcGoogle } from 'react-icons/fc';

const Login = () => {
  const { loginWithGoogle, loginWithEmail, signUpWithEmail, user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  if (user) {
    navigate('/');
    return null;
  }

  const handleAuth = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password);
        alert('Signup successful! Redirecting to Home.');
      } else {
        await loginWithEmail(email, password);
      }
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message.replace('Firebase: Error (auth/', '').replace(').', ''));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err) {
      console.error(err);
      setError('Google login failed.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-160px)]">
      <Card className="w-full max-w-sm p-6 space-y-6">
        <h2 className="text-3xl font-bold text-center text-gray-800">
          {isSignUp ? t('sign_up') : t('login')}
        </h2>
        
        <form onSubmit={handleAuth} className="space-y-4">
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-label="Email Address"
          />
          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            aria-label="Password"
          />
          
          {error && <div className="text-sm text-red-600 p-2 border border-red-200 bg-red-50 rounded">{error}</div>}

          <Button type="submit" className="w-full flex items-center justify-center space-x-2" disabled={isLoading}>
            {isLoading ? 'Processing...' : isSignUp ? t('sign_up') : t('login')}
            <ArrowRightCircleIcon className="h-5 w-5" />
          </Button>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-300" />
          </div>
          <div className="relative bg-white-custom px-3 text-sm font-medium text-gray-500">
            Or continue with
          </div>
        </div>

        <Button 
          variant="secondary" 
          onClick={handleGoogleLogin} 
          className="w-full flex items-center justify-center space-x-3 text-lg"
          aria-label="Login with Google"
        >
          <FcGoogle className="h-6 w-6" />
          <span>Google</span>
        </Button>

        <div className="text-center text-sm">
          {isSignUp ? (
            <span>
              Already have an account?{' '}
              <button 
                onClick={() => setIsSignUp(false)} 
                className="text-brand-cyan font-semibold hover:underline"
              >
                {t('login')}
              </button>
            </span>
          ) : (
            <span>
              Don't have an account?{' '}
              <button 
                onClick={() => setIsSignUp(true)} 
                className="text-brand-cyan font-semibold hover:underline"
              >
                {t('sign_up')}
              </button>
            </span>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Login;