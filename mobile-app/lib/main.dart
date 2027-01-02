import 'package:flutter/material.dart';

import 'core/constants.dart';
import 'screens/home_shell.dart';
import 'screens/login_screen.dart';
import 'services/api_service.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const LegalEaseApp());
}

class LegalEaseApp extends StatefulWidget {
  final ApiService? apiService;

  const LegalEaseApp({super.key, this.apiService});

  @override
  State<LegalEaseApp> createState() => _LegalEaseAppState();
}

class _LegalEaseAppState extends State<LegalEaseApp> {
  late final ApiService _api;

  @override
  void initState() {
    super.initState();
    _api = widget.apiService ?? ApiService();
    if (!_api.initialized) {
      _api.init();
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _api,
      builder: (context, _) {
        return MaterialApp(
          title: 'LegalEase AI',
          debugShowCheckedModeBanner: false,
          theme: ThemeData(
            useMaterial3: true,
            colorScheme: ColorScheme.fromSeed(
              seedColor: AppColors.navy,
              primary: AppColors.navy,
              secondary: AppColors.brass,
              surface: AppColors.surface,
            ),
            scaffoldBackgroundColor: AppColors.surface,
            inputDecorationTheme: InputDecorationTheme(
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: const BorderSide(color: AppColors.border),
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: const BorderSide(color: AppColors.border),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(10),
                borderSide: const BorderSide(color: AppColors.brass, width: 1.5),
              ),
            ),
          ),
          home: !_api.initialized
              ? const _SplashScreen()
              : _api.isAuthenticated
                  ? HomeShell(api: _api)
                  : LoginScreen(api: _api),
        );
      },
    );
  }
}

class _SplashScreen extends StatelessWidget {
  const _SplashScreen();

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: AppColors.navy,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.balance_rounded, color: AppColors.brass, size: 48),
            SizedBox(height: 16),
            Text(
              'LegalEase AI',
              style: TextStyle(
                color: Colors.white,
                fontSize: 22,
                fontWeight: FontWeight.w700,
              ),
            ),
            SizedBox(height: 18),
            CircularProgressIndicator(color: AppColors.brass),
          ],
        ),
      ),
    );
  }
}
