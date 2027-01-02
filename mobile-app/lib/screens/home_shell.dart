import 'package:flutter/material.dart';

import '../core/constants.dart';
import '../services/api_service.dart';
import 'documents_screen.dart';
import 'glossary_screen.dart';
import 'overview_screen.dart';
import 'rag_chat_screen.dart';
import 'settings_screen.dart';

class HomeShell extends StatefulWidget {
  final ApiService api;

  const HomeShell({super.key, required this.api});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _currentIndex = 0;

  void _selectTab(int index) {
    widget.api.touchActivity();
    setState(() => _currentIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    final titles = [
      'Overview',
      'My Documents',
      'AI Document Chat',
      'Legal Glossary',
      'Settings',
    ];

    final pages = [
      OverviewScreen(api: widget.api, onNavigateTab: _selectTab),
      DocumentsScreen(api: widget.api),
      RagChatScreen(api: widget.api),
      GlossaryScreen(api: widget.api),
      SettingsScreen(api: widget.api),
    ];

    return Listener(
      onPointerDown: (_) => widget.api.touchActivity(),
      child: Scaffold(
        backgroundColor: AppColors.surface,
        appBar: AppBar(
          backgroundColor: AppColors.navy,
          foregroundColor: Colors.white,
          title: Row(
            children: [
              const Icon(Icons.balance_rounded, color: AppColors.brass, size: 20),
              const SizedBox(width: 8),
              Text(
                titles[_currentIndex],
                style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w600),
              ),
            ],
          ),
          actions: [
            Container(
              margin: const EdgeInsets.only(right: 12),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: AppColors.navyLight,
                borderRadius: BorderRadius.circular(999),
                border: Border.all(color: AppColors.brass.withValues(alpha: 0.4)),
              ),
              child: const Text(
                'Not Legal Advice',
                style: TextStyle(fontSize: 10.5, color: AppColors.brass),
              ),
            ),
          ],
        ),
        body: IndexedStack(
          index: _currentIndex,
          children: pages,
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _currentIndex,
          onDestinationSelected: _selectTab,
          backgroundColor: Colors.white,
          indicatorColor: AppColors.brassLight,
          destinations: const [
            NavigationDestination(
              icon: Icon(Icons.dashboard_outlined),
              selectedIcon: Icon(Icons.dashboard_rounded, color: AppColors.navy),
              label: 'Home',
            ),
            NavigationDestination(
              icon: Icon(Icons.folder_outlined),
              selectedIcon: Icon(Icons.folder_rounded, color: AppColors.navy),
              label: 'Docs',
            ),
            NavigationDestination(
              icon: Icon(Icons.chat_bubble_outline_rounded),
              selectedIcon: Icon(Icons.chat_bubble_rounded, color: AppColors.navy),
              label: 'RAG Chat',
            ),
            NavigationDestination(
              icon: Icon(Icons.menu_book_outlined),
              selectedIcon: Icon(Icons.menu_book_rounded, color: AppColors.navy),
              label: 'Glossary',
            ),
            NavigationDestination(
              icon: Icon(Icons.settings_outlined),
              selectedIcon: Icon(Icons.settings_rounded, color: AppColors.navy),
              label: 'Settings',
            ),
          ],
        ),
      ),
    );
  }
}
