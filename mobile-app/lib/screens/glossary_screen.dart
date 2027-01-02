import 'package:flutter/material.dart';

import '../core/constants.dart';
import '../services/api_service.dart';

class GlossaryScreen extends StatefulWidget {
  final ApiService api;

  const GlossaryScreen({super.key, required this.api});

  @override
  State<GlossaryScreen> createState() => _GlossaryScreenState();
}

class _GlossaryScreenState extends State<GlossaryScreen> {
  final _searchController = TextEditingController();
  String _language = 'English';
  bool _loading = true;
  String? _error;
  List<Map<String, dynamic>> _terms = [];

  @override
  void initState() {
    super.initState();
    _language = (widget.api.user?['preferredLanguage'] ?? 'English').toString();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await widget.api.getGlossary(
        language: _language,
        search: _searchController.text,
      );
      final list = (res['terms'] as List?) ?? [];
      if (mounted) {
        setState(() {
          _terms = list.map((e) => Map<String, dynamic>.from(e as Map)).toList();
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _searchController,
                  onSubmitted: (_) => _load(),
                  decoration: InputDecoration(
                    hintText: 'Search legal terms (e.g. Indemnity)',
                    prefixIcon: const Icon(Icons.search),
                    suffixIcon: IconButton(
                      icon: const Icon(Icons.arrow_forward),
                      onPressed: _load,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              DropdownButton<String>(
                value: _language,
                items: AppConstants.languages
                    .map((l) => DropdownMenuItem(value: l, child: Text(l)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    setState(() => _language = v);
                    _load();
                  }
                },
              ),
            ],
          ),
        ),
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(child: Text(_error!, style: const TextStyle(color: AppColors.danger)))
                  : ListView.builder(
                      padding: const EdgeInsets.fromLTRB(16, 4, 16, 20),
                      itemCount: _terms.length,
                      itemBuilder: (context, index) {
                        final item = _terms[index];
                        return Card(
                          elevation: 0,
                          margin: const EdgeInsets.only(bottom: 10),
                          color: AppColors.card,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(12),
                            side: const BorderSide(color: AppColors.border),
                          ),
                          child: ExpansionTile(
                            title: Text(
                              (item['term'] ?? '').toString(),
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                                color: AppColors.navy,
                              ),
                            ),
                            subtitle: Text(
                              (item['category'] ?? 'General Legal').toString(),
                              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
                            ),
                            childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
                            children: [
                              Align(
                                alignment: Alignment.centerLeft,
                                child: Text(
                                  (item['simpleDefinition'] ?? '').toString(),
                                  style: const TextStyle(fontSize: 13.5, height: 1.45),
                                ),
                              ),
                              if ((item['detailedExplanation'] ?? '').toString().isNotEmpty) ...[
                                const SizedBox(height: 8),
                                Text(
                                  item['detailedExplanation'].toString(),
                                  style: const TextStyle(
                                    fontSize: 12.5,
                                    color: AppColors.textMuted,
                                    height: 1.4,
                                  ),
                                ),
                              ],
                              if ((item['example'] ?? '').toString().isNotEmpty) ...[
                                const SizedBox(height: 8),
                                Container(
                                  width: double.infinity,
                                  padding: const EdgeInsets.all(10),
                                  decoration: BoxDecoration(
                                    color: AppColors.surface,
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Text(
                                    'Example: ${item['example']}',
                                    style: const TextStyle(fontSize: 12),
                                  ),
                                ),
                              ],
                            ],
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }
}
