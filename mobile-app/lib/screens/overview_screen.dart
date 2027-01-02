import 'package:flutter/material.dart';

import '../core/constants.dart';
import '../services/api_service.dart';

class OverviewScreen extends StatefulWidget {
  final ApiService api;
  final ValueChanged<int> onNavigateTab;

  const OverviewScreen({
    super.key,
    required this.api,
    required this.onNavigateTab,
  });

  @override
  State<OverviewScreen> createState() => _OverviewScreenState();
}

class _OverviewScreenState extends State<OverviewScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic> _stats = {};
  List<Map<String, dynamic>> _recentDocs = [];

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Future.wait([
        widget.api.getDashboardStats(),
        widget.api.getDocuments(page: 1, limit: 5),
      ]);
      if (!mounted) return;
      setState(() {
        _stats = results[0] as Map<String, dynamic>;
        _recentDocs = results[1] as List<Map<String, dynamic>>;
      });
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } catch (_) {
      if (mounted) setState(() => _error = 'Failed to load dashboard overview.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final userName = (widget.api.user?['name'] ?? 'Counsel').toString();
    final usedBytes = (_stats['storageUsedBytes'] as num?)?.toDouble() ?? 0;
    final limitBytes =
        (_stats['storageLimitBytes'] as num?)?.toDouble() ?? (100 * 1024 * 1024);
    final usedMb = usedBytes / (1024 * 1024);
    final limitMb = limitBytes / (1024 * 1024);
    final quotaRatio = limitBytes > 0 ? (usedBytes / limitBytes).clamp(0.0, 1.0) : 0.0;
    final categories = (_stats['categoryDistribution'] as List?) ?? [];

    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: AppColors.navy,
              borderRadius: BorderRadius.circular(16),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Welcome back, $userName',
                  style: const TextStyle(
                    fontSize: 19,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Analyze Indian contracts, government notifications, and regulatory filings with grounded RAG answers.',
                  style: TextStyle(fontSize: 12.5, color: Color(0xFFCBD5E1)),
                ),
                const SizedBox(height: 14),
                Wrap(
                  spacing: 10,
                  runSpacing: 8,
                  children: [
                    ElevatedButton.icon(
                      onPressed: () => widget.onNavigateTab(1),
                      icon: const Icon(Icons.upload_file_rounded, size: 18),
                      label: const Text('Upload & Manage Docs'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.brass,
                        foregroundColor: AppColors.navyDark,
                      ),
                    ),
                    OutlinedButton.icon(
                      onPressed: () => widget.onNavigateTab(2),
                      icon: const Icon(Icons.chat_bubble_outline_rounded, size: 18),
                      label: const Text('Open RAG Chat'),
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.white,
                        side: const BorderSide(color: Color(0xFF475569)),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          if (_error != null)
            Card(
              color: const Color(0xFFFEF2F2),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  children: [
                    const Icon(Icons.error_outline, color: AppColors.danger),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        _error!,
                        style: const TextStyle(color: AppColors.danger, fontSize: 13),
                      ),
                    ),
                    TextButton(onPressed: _loadData, child: const Text('Retry')),
                  ],
                ),
              ),
            )
          else if (_loading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 40),
              child: Center(child: CircularProgressIndicator()),
            )
          else ...[
            GridView.count(
              crossAxisCount: 2,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              childAspectRatio: 1.55,
              children: [
                _MetricCard(
                  label: 'Total Documents',
                  value: '${_stats['totalDocuments'] ?? 0}',
                  icon: Icons.description_outlined,
                ),
                _MetricCard(
                  label: 'AI Analyzed',
                  value: '${_stats['totalAnalyzedDocuments'] ?? 0}',
                  icon: Icons.auto_awesome_outlined,
                ),
                _MetricCard(
                  label: 'RAG Conversations',
                  value: '${_stats['totalConversations'] ?? 0}',
                  icon: Icons.forum_outlined,
                ),
                _MetricCard(
                  label: 'Risk Findings',
                  value: '${_stats['totalRiskFindings'] ?? 0}',
                  icon: Icons.shield_outlined,
                ),
              ],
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
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Workspace Storage Quota',
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          '${usedMb.toStringAsFixed(1)} / ${limitMb.toStringAsFixed(0)} MB',
                          style: const TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w600,
                            color: AppColors.navy,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(6),
                      child: LinearProgressIndicator(
                        value: quotaRatio,
                        minHeight: 8,
                        backgroundColor: AppColors.surface,
                        color: quotaRatio > 0.85 ? AppColors.danger : AppColors.brass,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Max ${_stats['maxFileSizeMb'] ?? 10} MB per upload · Shared free-tier storage protection',
                      style: const TextStyle(fontSize: 11.5, color: AppColors.textMuted),
                    ),
                  ],
                ),
              ),
            ),
            if (categories.isNotEmpty) ...[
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
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Documents by Category',
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: AppColors.textPrimary,
                        ),
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: categories.map((item) {
                          final map = Map<String, dynamic>.from(item as Map);
                          return Chip(
                            label: Text('${map['category']}: ${map['count']}'),
                            backgroundColor: AppColors.surface,
                            side: const BorderSide(color: AppColors.border),
                          );
                        }).toList(),
                      ),
                    ],
                  ),
                ),
              ),
            ],
            const SizedBox(height: 14),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Recent Documents',
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                TextButton(
                  onPressed: () => widget.onNavigateTab(1),
                  child: const Text('View all'),
                ),
              ],
            ),
            if (_recentDocs.isEmpty)
              Card(
                elevation: 0,
                color: AppColors.card,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                  side: const BorderSide(color: AppColors.border),
                ),
                child: const Padding(
                  padding: EdgeInsets.all(18),
                  child: Text(
                    'No documents uploaded yet. Tap "Upload & Manage Docs" to begin.',
                    style: TextStyle(color: AppColors.textMuted, fontSize: 13),
                  ),
                ),
              )
            else
              ..._recentDocs.map(
                (doc) => Card(
                  elevation: 0,
                  margin: const EdgeInsets.only(bottom: 8),
                  color: AppColors.card,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                    side: const BorderSide(color: AppColors.border),
                  ),
                  child: ListTile(
                    onTap: () => widget.onNavigateTab(1),
                    leading: const Icon(Icons.article_outlined, color: AppColors.navy),
                    title: Text(
                      (doc['title'] ?? 'Untitled').toString(),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                    ),
                    subtitle: Text(
                      '${doc['category'] ?? 'Other'} · ${doc['processingStatus'] ?? 'pending'}',
                      style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
                    ),
                    trailing: const Icon(Icons.chevron_right_rounded),
                  ),
                ),
              ),
          ],
        ],
      ),
    );
  }
}

class _MetricCard extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;

  const _MetricCard({
    required this.label,
    required this.value,
    required this.icon,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      elevation: 0,
      color: AppColors.card,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: const BorderSide(color: AppColors.border),
      ),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Icon(icon, size: 20, color: AppColors.brass),
            Text(
              value,
              style: const TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.w700,
                color: AppColors.navy,
              ),
            ),
            Text(
              label,
              style: const TextStyle(fontSize: 12, color: AppColors.textMuted),
            ),
          ],
        ),
      ),
    );
  }
}
