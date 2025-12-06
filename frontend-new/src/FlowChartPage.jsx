import React from 'react';
import {
  BookOpen,
  Settings,
  BarChart,
  Users,
  Search,
  ArrowRight,
  Repeat,
  FileText,
  ArrowLeft,
  Home,
} from 'lucide-react';

export default function FlowChartPage({ setCurrentView }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 md:p-6">
      {/* Fixed Back Button - Always Visible */}
      <div className="fixed top-6 right-6 z-50">
        <button
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-xl hover:from-red-600 hover:to-orange-600 transition-all shadow-2xl hover:shadow-3xl hover:scale-105 group animate-pulse"
          title="Exit Flow Chart - Return to Dashboard"
        >
          <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          <span className="text-lg">EXIT TO DASHBOARD</span>
        </button>
      </div>

      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-xl p-4 md:p-8 pt-20 md:pt-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <BookOpen className="h-12 w-12 text-purple-600" />
              <div className="absolute -top-1 -right-1 h-6 w-6 bg-red-500 rounded-full flex items-center justify-center animate-bounce">
                <FileText className="h-3 w-3 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Library Management System Flow Chart
              </h1>
              <p className="text-gray-500 text-sm md:text-base">
                Visual guide to system navigation and workflow
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Bottom Bar */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-r from-red-500 to-orange-500 text-white z-40">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="flex items-center justify-center gap-3 w-full p-4 font-bold text-lg hover:bg-red-600 transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
            <span>EXIT TO APP</span>
          </button>
        </div>

        {/* Legend */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-blue-100">
              <span className="w-3 h-3 rounded-full bg-blue-500" />
            </div>
            <div>
              <p className="font-medium text-gray-800">Modules</p>
              <p className="text-gray-600 text-xs">Main sections of the system</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-green-100">
              <span className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <div>
              <p className="font-medium text-gray-800">Actions</p>
              <p className="text-gray-600 text-xs">Specific operations within modules</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-gray-100">
              <ArrowRight className="w-4 h-4 text-gray-500" />
            </div>
            <div>
              <p className="font-medium text-gray-800">Navigation</p>
              <p className="text-gray-600 text-xs">Flow between screens</p>
            </div>
          </div>
        </div>

        {/* Flow chart layout */}
        <div className="space-y-8">
          {/* Row 1: Login -> Dashboard */}
          <div className="relative flex flex-col md:flex-row items-center md:items-stretch gap-4">
            {/* Login Card */}
            <div className="flex-1 relative">
              <div className="bg-gradient-to-br from-blue-50 to-white border-2 border-blue-200 rounded-xl p-5 h-full shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <h2 className="font-bold text-lg text-blue-800">Login Portal</h2>
                </div>
                <p className="text-gray-600 text-sm mb-3">
                  Secure authentication for admins and users with role-based access control
                </p>
                <div className="text-xs text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full inline-block">
                  Entry Point
                </div>
              </div>
            </div>

            {/* Arrow */}
            <div className="hidden md:flex items-center justify-center w-16">
              <div className="relative">
                <ArrowRight className="w-8 h-8 text-blue-400" />
                <div className="absolute inset-0 animate-pulse">
                  <ArrowRight className="w-8 h-8 text-blue-600 opacity-50" />
                </div>
              </div>
            </div>

            {/* Dashboard Card */}
            <div className="flex-1 relative">
              <div className="bg-gradient-to-br from-purple-50 to-white border-2 border-purple-200 rounded-xl p-5 h-full shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <Home className="w-5 h-5 text-purple-600" />
                  </div>
                  <h2 className="font-bold text-lg text-purple-800">Main Dashboard</h2>
                </div>
                <p className="text-gray-600 text-sm mb-3">
                  Central hub with system statistics and quick access to all modules
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                    Stats Overview
                  </span>
                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                    Quick Navigation
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Three main modules */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Maintenance */}
            <div className="bg-gradient-to-b from-blue-50 to-white border-2 border-blue-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Settings className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-blue-800">Maintenance</h3>
                  <p className="text-blue-600 text-sm">System Configuration</p>
                </div>
              </div>
              <ul className="space-y-2">
                {[
                  'Add New Book/Movie',
                  'Update Book Details',
                  'Add Membership',
                  'Extend/Cancel Membership',
                  'User Management'
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-2 h-2 rounded-full bg-blue-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t border-blue-100">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Access:</span> Admin only
                </p>
              </div>
            </div>

            {/* Transactions */}
            <div className="bg-gradient-to-b from-green-50 to-white border-2 border-green-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-green-800">Transactions</h3>
                  <p className="text-green-600 text-sm">Library Operations</p>
                </div>
              </div>
              <ul className="space-y-2">
                {[
                  'Issue Books to Members',
                  'Return Books with Fine Calc',
                  'Search Books by Criteria',
                  'Track Borrowing History'
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-2 h-2 rounded-full bg-green-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t border-green-100">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Access:</span> Admin & Users
                </p>
              </div>
            </div>

            {/* Reports */}
            <div className="bg-gradient-to-b from-purple-50 to-white border-2 border-purple-200 rounded-xl p-5 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <BarChart className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-purple-800">Reports</h3>
                  <p className="text-purple-600 text-sm">Analytics & Insights</p>
                </div>
              </div>
              <ul className="space-y-2">
                {[
                  'Available Books Report',
                  'Issued Books Report',
                  'Overdue Books with Fines',
                  'Active Members List',
                  'Transaction History',
                  'Fine Collection Report'
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                    <div className="w-2 h-2 rounded-full bg-purple-400" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-4 pt-4 border-t border-purple-100">
                <p className="text-xs text-gray-500">
                  <span className="font-medium">Fine Reports:</span> Admin only
                </p>
              </div>
            </div>
          </div>

          {/* Row 3: Detailed transaction flow */}
          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-orange-100 to-yellow-100 flex items-center justify-center">
                <Repeat className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">
                  Detailed Transaction Flow
                </h3>
                <p className="text-gray-600 text-sm">
                  Step-by-step process for issuing and returning books
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Issue Flow */}
              <div className="bg-white border border-green-100 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-green-600" />
                  </div>
                  <h4 className="font-bold text-green-700 text-lg">
                    Book Issue Process
                  </h4>
                </div>
                <div className="space-y-4">
                  {[
                    { step: 1, text: 'Navigate to Transactions → Book Issue' },
                    { step: 2, text: 'Select available book from the list' },
                    { step: 3, text: 'Enter member details and issue date' },
                    { step: 4, text: 'System auto-calculates return date (15 days max)' },
                    { step: 5, text: 'Confirm → Book status changes to "Issued"' }
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 text-white text-xs flex items-center justify-center font-bold">
                        {item.step}
                      </div>
                      <p className="text-gray-700 text-sm pt-0.5">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Return Flow */}
              <div className="bg-white border border-orange-100 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <Repeat className="w-4 h-4 text-orange-600" />
                  </div>
                  <h4 className="font-bold text-orange-700 text-lg">
                    Return & Fine Process
                  </h4>
                </div>
                <div className="space-y-4">
                  {[
                    { step: 1, text: 'Go to Transactions → Return Book' },
                    { step: 2, text: 'Select issued book and verify serial number' },
                    { step: 3, text: 'System calculates fine (₹10/day for overdue)' },
                    { step: 4, text: 'If fine > ₹0, collect payment and mark as paid' },
                    { step: 5, text: 'Confirm return → Book becomes "Available" again' }
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center font-bold">
                        {item.step}
                      </div>
                      <p className="text-gray-700 text-sm pt-0.5">{item.text}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-xs text-orange-800 font-medium">
                    💡 Fine Calculation: ₹10 × Days Late (after expected return date)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Exit Button */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-gray-600 mb-4">
              Ready to use the actual system?
            </p>
            <button
              onClick={() => setCurrentView('dashboard')}
              className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-lg rounded-xl hover:from-red-600 hover:to-orange-600 transition-all shadow-xl hover:shadow-2xl hover:scale-105 mx-auto group"
            >
              <Home className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-xl">EXIT FLOW CHART & GO TO DASHBOARD</span>
              <ArrowLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}