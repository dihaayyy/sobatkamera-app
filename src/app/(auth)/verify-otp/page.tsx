'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';

export default function VerifyOtpPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp, requestOtp } = useAuth();
  
  const emailFromParams = searchParams?.get('email') || '';
  
  const [email, setEmail] = useState(emailFromParams);
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !otp) {
      setError('Email dan kode OTP harus diisi');
      return;
    }

    if (otp.length !== 6) {
      setError('Kode OTP harus 6 digit');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await verifyOtp(email, otp);
      setSuccess('Email berhasil diverifikasi!');
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push('/login?verified=true');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Kode OTP tidak valid atau sudah expired');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email) {
      setError('Email tidak boleh kosong');
      return;
    }

    if (countdown > 0) {
      return;
    }

    setIsResending(true);
    setError('');
    setSuccess('');

    try {
      await requestOtp(email);
      setSuccess('Kode OTP baru telah dikirim ke email Anda!');
      setCountdown(60); // 60 seconds countdown
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err.message || 'Gagal mengirim ulang OTP');
    } finally {
      setIsResending(false);
    }
  };

  // Auto-submit when OTP is complete
  useEffect(() => {
    if (otp.length === 6 && email) {
      handleSubmit(new Event('submit') as any);
    }
  }, [otp]);

  if (success && success.includes('berhasil diverifikasi')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <Card>
            <CardContent className="text-center py-12">
              <div className="mx-auto h-16 w-16 bg-green-600 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Verifikasi Berhasil!
              </h2>
              <p className="text-gray-600 mb-6">
                Email Anda telah berhasil diverifikasi. Anda akan diarahkan ke halaman login.
              </p>
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">
            Verifikasi Email
          </h2>
          <p className="mt-2 text-gray-600">
            Masukkan kode OTP 6 digit yang telah dikirim ke email Anda
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">Kode Verifikasi</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert type="error" className="mb-6">
                {error}
              </Alert>
            )}

            {success && (
              <Alert type="success" className="mb-6">
                {success}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="masukkan@email.com"
                  disabled={!!emailFromParams}
                  className={emailFromParams ? 'bg-gray-50' : ''}
                />
              </div>

              {/* OTP Field */}
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                  Kode OTP
                </label>
                <Input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={handleOtpChange}
                  required
                  placeholder="123456"
                  maxLength={6}
                  className="text-center text-2xl tracking-widest font-mono"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Kode akan expired dalam 10 menit
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || otp.length !== 6}
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Memverifikasi...
                  </>
                ) : (
                  'Verifikasi OTP'
                )}
              </Button>
            </form>

            {/* Resend OTP */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 mb-3">
                Tidak menerima kode?
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleResendOtp}
                disabled={isResending || countdown > 0}
                className="w-full"
              >
                {isResending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                    Mengirim...
                  </>
                ) : countdown > 0 ? (
                  `Kirim ulang dalam ${countdown}s`
                ) : (
                  'Kirim Ulang OTP'
                )}
              </Button>
            </div>

            {/* Back to Login */}
            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}