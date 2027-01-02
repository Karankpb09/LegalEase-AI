import 'package:flutter/material.dart';

import '../core/constants.dart';
import '../services/api_service.dart';

class SettingsScreen extends StatefulWidget {
  final ApiService api;

  const SettingsScreen({super.key, required this.api});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late final TextEditingController _nameController;
  late final TextEditingController _serverController;
  String _language = 'English';
  String _level = 'Beginner';
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _nameController = TextEditingController(
      text: (widget.api.user?['name'] ?? '').toString(),
    );
    _serverController = TextEditingController(text: widget.api.baseUrl);
    _language = (widget.api.user?['preferredLanguage'] ?? 'English').toString();
    _level = (widget.api.user?['preferredExplanationLevel'] ?? 'Beginner').toString();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _serverController.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    try {
      if (_serverController.text.trim().isNotEmpty &&
          _serverController.text.trim() != widget.api.baseUrl) {
        await widget.api.setBaseUrl(_serverController.text.trim());
      }
      await widget.api.updateSettings(
        name: _nameController.text,
        preferredLanguage: _language,
        preferredExplanationLevel: _level,
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Preferences saved.')),
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.api.user ?? {};
    final role = (user['role'] ?? 'user').toString().toUpperCase();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          elevation: 0,
          color: AppColors.card,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: AppColors.border),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 24,
                  backgroundColor: AppColors.navy,
                  child: Text(
                    (user['name'] ?? 'U').toString().substring(0, 1).toUpperCase(),
                    style: const TextStyle(color: AppColors.brass, fontWeight: FontWeight.w700),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        (user['name'] ?? 'User').toString(),
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        (user['email'] ?? '').toString(),
                        style: const TextStyle(fontSize: 12.5, color: AppColors.textMuted),
                      ),
                    ],
                  ),
                ),
                Chip(
                  label: Text(role, style: const TextStyle(fontSize: 11)),
                  backgroundColor: AppColors.brassLight,
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 14),
        Card(
          elevation: 0,
          color: AppColors.card,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: AppColors.border),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text(
                  'Profile & AI Defaults',
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _nameController,
                  decoration: const InputDecoration(labelText: 'Full Name'),
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  initialValue: _language,
                  decoration: const InputDecoration(labelText: 'Preferred Language'),
                  items: AppConstants.languages
                      .map((l) => DropdownMenuItem(value: l, child: Text(l)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setState(() => _language = v);
                  },
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  initialValue: _level,
                  decoration: const InputDecoration(labelText: 'Explanation Level'),
                  items: AppConstants.explanationLevels
                      .map((l) => DropdownMenuItem(value: l, child: Text(l)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setState(() => _level = v);
                  },
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _serverController,
                  decoration: const InputDecoration(
                    labelText: 'Node.js Backend API URL',
                    helperText: 'Render cloud or http://10.0.2.2:5000/api on emulator',
                  ),
                ),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _saving ? null : _save,
                  style: FilledButton.styleFrom(backgroundColor: AppColors.navy),
                  child: Text(_saving ? 'Saving...' : 'Save Preferences'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 14),
        Card(
          elevation: 0,
          color: AppColors.card,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: const BorderSide(color: AppColors.border),
          ),
          child: const ListTile(
            leading: Icon(Icons.timer_outlined, color: AppColors.navy),
            title: Text('Automatic Session Security'),
            subtitle: Text(
              'You will be signed out automatically after 30 minutes of inactivity.',
              style: TextStyle(fontSize: 12.5),
            ),
          ),
        ),
        const SizedBox(height: 18),
        OutlinedButton.icon(
          onPressed: () => widget.api.logout(),
          icon: const Icon(Icons.logout_rounded, color: AppColors.danger),
          label: const Text('Sign out', style: TextStyle(color: AppColors.danger)),
          style: OutlinedButton.styleFrom(
            minimumSize: const Size.fromHeight(48),
            side: const BorderSide(color: Color(0xFFFECACA)),
          ),
        ),
      ],
    );
  }
}
