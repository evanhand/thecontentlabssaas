import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, FileText, Shield, AlertTriangle } from 'lucide-react';

function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-content-blue/10 rounded-lg">
                <FileText className="h-6 w-6 text-content-blue" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Terms and Conditions</h1>
                <p className="text-sm text-gray-600">Last updated: January 3, 2025</p>
              </div>
            </div>
            <Link 
              to="/" 
              className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-8">
          
          {/* Introduction */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Introduction</h2>
            <p className="text-gray-700 mb-4">
              Welcome to The Content Labs ("we," "our," or "us"). These Terms and Conditions ("Terms") govern your use of our website and services located at thecontentlabs.app (the "Service") operated by The Content Labs.
            </p>
            <p className="text-gray-700">
              By accessing or using our Service, you agree to be bound by these Terms. If you disagree with any part of these terms, then you may not access the Service.
            </p>
          </div>

          {/* Acceptance of Terms */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Acceptance of Terms</h2>
            <p className="text-gray-700">
              By creating an account or using our services, you acknowledge that you have read, understood, and agree to be bound by these Terms and our Privacy Policy. These Terms apply to all visitors, users, and others who access or use the Service.
            </p>
          </div>

          {/* Description of Service */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Description of Service</h2>
            <p className="text-gray-700 mb-4">
              The Content Labs provides AI-powered content creation and strategy tools, including but not limited to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Content analysis and optimization recommendations</li>
              <li>Competitor analysis and insights</li>
              <li>AI-powered content generation tools</li>
              <li>Content calendar and planning features</li>
              <li>Performance tracking and analytics</li>
              <li>Educational resources and training materials</li>
            </ul>
          </div>

          {/* User Accounts */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. User Accounts</h2>
            <p className="text-gray-700 mb-4">
              To access certain features of our Service, you must create an account. You are responsible for:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
              <li>Maintaining the confidentiality of your account credentials</li>
              <li>All activities that occur under your account</li>
              <li>Providing accurate and complete information</li>
              <li>Updating your information to keep it current</li>
            </ul>
            <p className="text-gray-700">
              You must notify us immediately of any unauthorized use of your account or any other breach of security.
            </p>
          </div>

          {/* Subscription and Payment */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Subscription and Payment</h2>
            <p className="text-gray-700 mb-4">
              Our Service offers both free and paid subscription plans. For paid subscriptions:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-4">
              <li>Subscription fees are billed in advance on a monthly basis</li>
              <li>All fees are non-refundable except as required by law or as specified in our refund policy</li>
              <li>We offer a 30-day money-back guarantee for new subscribers</li>
              <li>You may cancel your subscription at any time through your account settings</li>
              <li>Upon cancellation, your access will continue until the end of your current billing period</li>
            </ul>
          </div>

          {/* Acceptable Use */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Acceptable Use</h2>
            <p className="text-gray-700 mb-4">
              You agree not to use the Service to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Violate any applicable laws or regulations</li>
              <li>Infringe upon the rights of others</li>
              <li>Upload or transmit malicious code or harmful content</li>
              <li>Attempt to gain unauthorized access to our systems</li>
              <li>Use the Service for any illegal or unauthorized purpose</li>
              <li>Reverse engineer or attempt to extract source code</li>
            </ul>
          </div>

          {/* Intellectual Property */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Intellectual Property</h2>
            <p className="text-gray-700 mb-4">
              The Service and its original content, features, and functionality are and will remain the exclusive property of The Content Labs and its licensors. The Service is protected by copyright, trademark, and other laws.
            </p>
            <p className="text-gray-700">
              You retain ownership of any content you create using our Service, but you grant us a license to use, store, and process such content solely for the purpose of providing the Service.
            </p>
          </div>

          {/* Limitation of Liability */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">8. Limitation of Liability</h2>
            <p className="text-gray-700 mb-4">
              In no event shall The Content Labs, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the Service.
            </p>
          </div>

          {/* Termination */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">9. Termination</h2>
            <p className="text-gray-700">
              We may terminate or suspend your account and bar access to the Service immediately, without prior notice or liability, under our sole discretion, for any reason whatsoever, including without limitation if you breach the Terms.
            </p>
          </div>

          {/* Changes to Terms */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">10. Changes to Terms</h2>
            <p className="text-gray-700">
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days notice prior to any new terms taking effect.
            </p>
          </div>

          {/* Contact Information */}
          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-700">
              If you have any questions about these Terms and Conditions, please contact us at:
            </p>
            <p className="text-gray-700 mt-2">
              Email: support@thecontentlabs.app
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TermsAndConditions;