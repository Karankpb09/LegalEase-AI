import 'package:flutter/material.dart';

class AppColors {
  static const Color navy = Color(0xFF0F223D);
  static const Color navyDark = Color(0xFF091527);
  static const Color navyLight = Color(0xFF1E3A5F);
  static const Color brass = Color(0xFFC5933E);
  static const Color brassLight = Color(0xFFFDF8EE);
  static const Color surface = Color(0xFFF8F9FA);
  static const Color card = Colors.white;
  static const Color border = Color(0xFFE2E8F0);
  static const Color textPrimary = Color(0xFF0F172A);
  static const Color textMuted = Color(0xFF64748B);
  static const Color danger = Color(0xFFDC2626);
  static const Color success = Color(0xFF059669);
  static const Color warning = Color(0xFFD97706);
}

class AppConstants {
  static const String defaultApiBaseUrl =
      'https://legalease-ai-backend-ffqr.onrender.com/api';
  static const String emulatorApiBaseUrl = 'http://10.0.2.2:5000/api';
  static const Duration inactivityTimeout = Duration(minutes: 30);

  static const int defaultMaxFileSizeMb = 10;

  static const List<String> documentCategories = [
    'Employment Agreement',
    'Rental Agreement',
    'Loan Agreement',
    'Business Contract',
    'Government Notification',
    'Regulatory Document',
    'Privacy Policy',
    'Terms and Conditions',
    'Other',
  ];

  static const List<String> languages = [
    'English',
    'Hindi',
    'Marathi',
  ];

  static const List<String> explanationLevels = [
    'Beginner',
    'Intermediate',
    'Professional',
  ];

  static const String legalDisclaimer =
      'Informational only — LegalEase AI provides plain-language explanations, not professional legal advice. Consult a qualified advocate for binding legal decisions.';
}
