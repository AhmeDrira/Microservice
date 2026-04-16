import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useKeycloak } from '@react-keycloak/web';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { GraduationCap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { resolveAuthRedirectUri } from '../../../keycloak';

export function SignInPage() {
  const hasRequestedRedirect = useRef(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [redirectError, setRedirectError] = useState(false);
  const { keycloak } = useKeycloak();

  const triggerKeycloakLogin = useCallback(async () => {
    setRedirectError(false);
    setIsRedirecting(true);

    try {
      await keycloak.login({
        redirectUri: resolveAuthRedirectUri(),
      });
    } catch {
      setIsRedirecting(false);
      setRedirectError(true);
      toast.error('Impossible de rediriger vers Keycloak.');
    }
  }, [keycloak]);

  useEffect(() => {
    if (hasRequestedRedirect.current || keycloak.authenticated) {
      return;
    }

    hasRequestedRedirect.current = true;
    void triggerKeycloakLogin();
  }, [keycloak.authenticated, triggerKeycloakLogin]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4">
      <div className="w-full max-w-md">
        {/* Logo & Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] mb-4 shadow-lg">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">LearnHub</h1>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Redirection en cours</CardTitle>
            <CardDescription>
              LearnHub utilise Keycloak pour une authentification securisee.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-gray-700">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{isRedirecting ? 'Redirection vers Keycloak...' : 'Preparation de la redirection...'}</span>
            </div>
            {redirectError && (
              <Button type="button" className="w-full bg-[#4F46E5] hover:bg-[#4338CA]" onClick={() => void triggerKeycloakLogin()}>
                Reessayer la redirection
              </Button>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="text-[#4F46E5] hover:underline font-semibold">
                Sign Up
              </Link>
            </div>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-gray-500 mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
