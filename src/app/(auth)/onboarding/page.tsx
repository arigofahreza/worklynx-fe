'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Building2, Briefcase, ArrowRight, Check } from 'lucide-react';
import { apiClient } from '@/lib/api';

// Dummy enums - nanti bisa diambil dari backend
const DEPARTMENTS = [
  { value: 'engineering', label: 'Engineering' },
  { value: 'product', label: 'Product Management' },
  { value: 'design', label: 'Design' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'sales', label: 'Sales' },
  { value: 'finance', label: 'Finance' },
  { value: 'hr', label: 'Human Resources' },
  { value: 'operations', label: 'Operations' },
  { value: 'customer_success', label: 'Customer Success' },
  { value: 'legal', label: 'Legal' },
];

const POSITIONS = [
  { value: 'intern', label: 'Intern' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid_level', label: 'Mid Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
  { value: 'manager', label: 'Manager' },
  { value: 'senior_manager', label: 'Senior Manager' },
  { value: 'director', label: 'Director' },
  { value: 'vp', label: 'Vice President' },
  { value: 'c_level', label: 'C-Level Executive' },
];

export default function OnboardingPage() {
  const { data: session, update, status } = useSession();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [loading, setLoading] = useState(false);

  // Debug: Log session status on mount
  console.log('📋 Onboarding Page - Session Status:', {
    status,
    onboarding_completed: session?.user?.onboarding_completed,
    department: session?.user?.department,
    position: session?.user?.position,
  });

  // Redirect if onboarding already completed
  useEffect(() => {
    if (status === 'authenticated' && session?.user?.onboarding_completed) {
      console.log('✅ User already completed onboarding, redirecting to dashboard...');
      router.push('/dashboard');
    }
  }, [status, session?.user?.onboarding_completed, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!department || !position) {
      alert('Please select both department and position');
      return;
    }

    try {
      setLoading(true);
      console.log('🔄 Completing onboarding...', { department, position });

      // Update user profile with department and position
      const response = await apiClient.put('/users/me', {
        department,
        position,
        onboarding_completed: true,
      }, {
        headers: {
          Authorization: `Bearer ${session?.accessToken}`,
        },
      });

      console.log('✅ Profile updated:', response.data);

      // Update session to reflect onboarding completed
      // NextAuth will trigger JWT callback with trigger: 'update'
      await update({
        department,
        position,
        onboarding_completed: true,
      });

      console.log('✅ Session updated, redirecting to dashboard...');

      // Small delay to ensure session update completes
      await new Promise(resolve => setTimeout(resolve, 500));

      // Force reload to ensure middleware re-evaluates
      window.location.href = '/dashboard';
    } catch (error: any) {
      console.error('❌ Error completing onboarding:', error);
      console.error('Error details:', error.response?.data);
      alert('Failed to complete onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Building2 className="text-blue-600" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome to WorkLynx! 👋
            </h1>
            <p className="text-gray-600">
              Let&apos;s set up your profile to get you started
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                {step > 1 ? <Check size={20} /> : '1'}
              </div>
              <div className={`w-16 h-1 mx-2 ${
                step >= 2 ? 'bg-blue-600' : 'bg-gray-200'
              }`} />
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                2
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 1: Department */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="flex items-center text-lg font-semibold text-gray-900 mb-4">
                    <Building2 className="mr-2 text-blue-600" size={24} />
                    Select Your Department
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {DEPARTMENTS.map((dept) => (
                      <button
                        key={dept.value}
                        type="button"
                        onClick={() => setDepartment(dept.value)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          department === dept.value
                            ? 'border-blue-600 bg-blue-50 text-blue-900'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        <div className="font-medium">{dept.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!department) {
                      alert('Please select a department');
                      return;
                    }
                    setStep(2);
                  }}
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  Continue
                  <ArrowRight className="ml-2" size={20} />
                </button>
              </div>
            )}

            {/* Step 2: Position */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <label className="flex items-center text-lg font-semibold text-gray-900 mb-4">
                    <Briefcase className="mr-2 text-blue-600" size={24} />
                    Select Your Position
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {POSITIONS.map((pos) => (
                      <button
                        key={pos.value}
                        type="button"
                        onClick={() => setPosition(pos.value)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          position === pos.value
                            ? 'border-blue-600 bg-blue-50 text-blue-900'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        <div className="font-medium">{pos.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !position}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Completing...
                      </>
                    ) : (
                      <>
                        Complete Setup
                        <Check className="ml-2" size={20} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
            <p>You can update this information later in your profile settings</p>
          </div>
        </div>
      </div>
    </div>
  );
}
