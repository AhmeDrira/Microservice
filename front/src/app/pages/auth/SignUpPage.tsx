import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useKeycloak } from '@react-keycloak/web';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, GraduationCap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { resolveAuthRedirectUri } from '../../../keycloak';

export function SignUpPage() {
  const hasRequestedRedirect = useRef(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [redirectError, setRedirectError] = useState(false);
  const { keycloak } = useKeycloak();

  const triggerKeycloakRegister = useCallback(async () => {
    setRedirectError(false);
    setIsRedirecting(true);

    try {
      await keycloak.register({
        redirectUri: resolveAuthRedirectUri(),
      });
    } catch {
      setIsRedirecting(false);
      setRedirectError(true);
      toast.error('Impossible de rediriger vers l\'inscription Keycloak.');
    }
  }, [keycloak]);

  useEffect(() => {
    if (hasRequestedRedirect.current || keycloak.authenticated) {
      return;
    }

    hasRequestedRedirect.current = true;
    void triggerKeycloakRegister();
  }, [keycloak.authenticated, triggerKeycloakRegister]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            to="/signin" 
            className="inline-flex items-center gap-2 text-gray-600 hover:text-[#4F46E5] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back to Sign In</span>
          </Link>
        </div>

        {/* Logo & Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] mb-4 shadow-lg">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">LearnHub</h1>
          <p className="text-gray-600 mt-2">Create your student account</p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">Creation du compte</CardTitle>
            <CardDescription>
              Redirection vers Keycloak pour une inscription centralisee.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-gray-700">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>{isRedirecting ? 'Redirection vers Keycloak...' : 'Preparation de la redirection...'}</span>
            </div>
            {redirectError && (
              <Button type="button" className="w-full bg-[#4F46E5] hover:bg-[#4338CA]" onClick={() => void triggerKeycloakRegister()}>
                Reessayer la redirection
              </Button>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center text-gray-600">
              Already have an account?{' '}
              <Link to="/signin" className="text-[#4F46E5] hover:underline font-semibold">
                Sign In
              </Link>
            </div>
          </CardFooter>
        </Card>

        <p className="text-center text-xs text-gray-500 mt-6">
          By creating an account, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}