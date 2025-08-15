import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight } from 'lucide-react';

export function SetupWizardSuccess() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative">
      {/* Background elements with fixed positioning */}
      <div className="fixed top-0 right-0 w-1/2 h-1/2 bg-content-blue/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 z-0 animate-pulse-slow"></div>
      <div className="fixed bottom-0 left-0 w-1/2 h-1/2 bg-content-purple/10 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/3 z-0 animate-pulse-slow" style={{animationDelay: '1.5s'}}></div>
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-20 pointer-events-none"></div>
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all duration-500 hover:shadow-[0_20px_50px_rgba(8,_112,_184,_0.7)]">
          <div className="p-14 text-center">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse-slow">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Setup Complete!</h2>
            
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Thank you for providing your information. We'll use this to create a personalized content strategy for you.
            </p>
            
            <div className="space-y-4">
              <Link
                to="/setup-wizard-results" 
                className="inline-flex items-center px-10 py-5 border border-transparent text-lg font-medium rounded-xl shadow-lg text-white bg-gradient-to-r from-content-blue to-content-purple hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-content-blue transition-all duration-300 hover:shadow-xl transform hover:scale-105"
              >
                View Your Audit Results
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              
              <p className="text-sm text-gray-500 mt-4">
                You can always update your information in the settings section later.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}