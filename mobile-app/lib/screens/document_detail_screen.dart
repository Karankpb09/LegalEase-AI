import 'package:flutter/material.dart';

import '../core/constants.dart';
import '../services/api_service.dart';

class DocumentDetailScreen extends StatefulWidget {
  final ApiService api;
  final String documentId;
  final String initialTitle;

  const DocumentDetailScreen({
    super.key,
    required this.api,
    required this.documentId,
    required this.initialTitle,
  });

  @override
  State<DocumentDetailScreen> createState() => _DocumentDetailScreenState();
}

class _DocumentDetailScreenState extends State<DocumentDetailScreen>
    with SingleTickerProviderStateMixin {
  late final TabController _tabController;
  bool _loading = true;
  bool _runningAi = false;
  String? _error;

  Map<String, dynamic>? _document;
  Map<String, dynamic>? _analysis;
  String _language = 'English';
  String _level = 'Beginner';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _language = (widget.api.user?['preferredLanguage'] ?? 'English').toString();
    _level = (widget.api.user?['preferredExplanationLevel'] ?? 'Beginner').toString();
    _load();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final doc = await widget.api.getDocumentById(widget.documentId);
      Map<String, dynamic>? latest;
      try {
        final analysisRes = await widget.api.getDocumentAnalysis(widget.documentId);
        if (analysisRes['latest'] is Map) {
          latest = Map<String, dynamic>.from(analysisRes['latest'] as Map);
        }
      } catch (_) {}

      if (mounted) {
        setState(() {
          _document = doc;
          _analysis = latest;
        });
      }
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _simplify() async {
    setState(() {
      _runningAi = true;
      _error = null;
    });
    try {
      final analysis = await widget.api.simplifyDocument(
        documentId: widget.documentId,
        language: _language,
        explanationLevel: _level,
      );
      if (mounted) setState(() => _analysis = analysis);
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _runningAi = false);
    }
  }

  Future<void> _detectRisks() async {
    setState(() {
      _runningAi = true;
      _error = null;
    });
    try {
      final analysis = await widget.api.detectRisks(
        documentId: widget.documentId,
        language: _language,
      );
      if (mounted) setState(() => _analysis = analysis);
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    } finally {
      if (mounted) setState(() => _runningAi = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      appBar: AppBar(
        title: Text(
          (_document?['title'] ?? widget.initialTitle).toString(),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        backgroundColor: AppColors.navy,
        foregroundColor: Colors.white,
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.brass,
          unselectedLabelColor: Colors.white70,
          indicatorColor: AppColors.brass,
          tabs: const [
            Tab(text: 'Original'),
            Tab(text: 'Simplify'),
            Tab(text: 'Risks'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(child: Text(_error!, style: const TextStyle(color: AppColors.danger)))
              : TabBarView(
                  controller: _tabController,
                  children: [
                    _buildOriginalTab(),
                    _buildSimplifyTab(),
                    _buildRisksTab(),
                  ],
                ),
    );
  }

  Widget _buildOriginalTab() {
    final pages = (_document?['pages'] as List?) ?? [];
    final clauses = (_document?['clauses'] as List?) ?? [];

    if (pages.isEmpty && clauses.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Text(
            'No extracted text available yet. Process the document first.',
            textAlign: TextAlign.center,
            style: TextStyle(color: AppColors.textMuted),
          ),
        ),
      );
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        ...pages.map((p) {
          final page = Map<String, dynamic>.from(p as Map);
          return Card(
            elevation: 0,
            margin: const EdgeInsets.only(bottom: 12),
            color: AppColors.card,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
              side: const BorderSide(color: AppColors.border),
            ),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Page ${page['pageNumber'] ?? '?'}',
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      color: AppColors.navy,
                    ),
                  ),
                  const Divider(),
                  SelectableText(
                    (page['text'] ?? '').toString(),
                    style: const TextStyle(fontSize: 13.5, height: 1.5),
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _buildSimplifyTab() {
    final simplified = (_analysis?['simplifiedClauses'] as List?) ?? [];
    final summary = (_analysis?['summary'] ?? '').toString();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          elevation: 0,
          color: AppColors.card,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
            side: const BorderSide(color: AppColors.border),
          ),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _language,
                        decoration: const InputDecoration(labelText: 'Language'),
                        items: AppConstants.languages
                            .map((l) => DropdownMenuItem(value: l, child: Text(l)))
                            .toList(),
                        onChanged: (v) {
                          if (v != null) setState(() => _language = v);
                        },
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: _level,
                        decoration: const InputDecoration(labelText: 'Level'),
                        items: AppConstants.explanationLevels
                            .map((lvl) => DropdownMenuItem(value: lvl, child: Text(lvl)))
                            .toList(),
                        onChanged: (v) {
                          if (v != null) setState(() => _level = v);
                        },
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                FilledButton.icon(
                  onPressed: _runningAi ? null : _simplify,
                  style: FilledButton.styleFrom(backgroundColor: AppColors.navy),
                  icon: _runningAi
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.brass),
                        )
                      : const Icon(Icons.auto_awesome_outlined),
                  label: Text(_runningAi ? 'Analyzing clauses...' : 'Simplify Clauses'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        if (summary.isNotEmpty)
          Card(
            elevation: 0,
            color: AppColors.brassLight,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
              side: const BorderSide(color: AppColors.brass),
            ),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Document Summary',
                    style: TextStyle(fontWeight: FontWeight.w700, color: AppColors.navy),
                  ),
                  const SizedBox(height: 6),
                  Text(summary, style: const TextStyle(fontSize: 13.5, height: 1.45)),
                ],
              ),
            ),
          ),
        const SizedBox(height: 10),
        if (simplified.isEmpty)
          const Padding(
            padding: EdgeInsets.all(20),
            child: Center(
              child: Text(
                'Tap "Simplify Clauses" to generate plain-language clause breakdowns in English, Hindi, or Marathi.',
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.textMuted),
              ),
            ),
          )
        else
          ...simplified.map((item) {
            final clause = Map<String, dynamic>.from(item as Map);
            return Card(
              elevation: 0,
              margin: const EdgeInsets.only(bottom: 10),
              color: AppColors.card,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
                side: const BorderSide(color: AppColors.border),
              ),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${clause['sectionTitle'] ?? 'Clause'} · Page ${clause['sourcePage'] ?? '?'}',
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        color: AppColors.navy,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      (clause['simplifiedExplanation'] ?? '').toString(),
                      style: const TextStyle(fontSize: 13.5, height: 1.45),
                    ),
                    if ((clause['keyTakeaway'] ?? '').toString().isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Text(
                        'Key Takeaway: ${clause['keyTakeaway']}',
                        style: const TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                          color: AppColors.navyLight,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }

  Widget _buildRisksTab() {
    final findings = (_analysis?['riskFindings'] as List?) ?? [];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        FilledButton.icon(
          onPressed: _runningAi ? null : _detectRisks,
          style: FilledButton.styleFrom(backgroundColor: AppColors.navy),
          icon: _runningAi
              ? const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.brass),
                )
              : const Icon(Icons.shield_outlined),
          label: Text(_runningAi ? 'Scanning risks...' : 'Run Risk & Obligation Analysis'),
        ),
        const SizedBox(height: 10),
        Container(
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(
            color: AppColors.card,
            borderRadius: BorderRadius.circular(10),
            border: const Border.fromBorderSide(BorderSide(color: AppColors.border)),
          ),
          child: const Text(
            'Flags are informational highlights only and do not constitute legal advice.',
            style: TextStyle(fontSize: 11.5, color: AppColors.textMuted),
          ),
        ),
        const SizedBox(height: 12),
        if (findings.isEmpty)
          const Padding(
            padding: EdgeInsets.all(20),
            child: Center(
              child: Text(
                'No risk scan loaded yet. Tap "Run Risk & Obligation Analysis".',
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.textMuted),
              ),
            ),
          )
        else
          ...findings.map((item) {
            final risk = Map<String, dynamic>.from(item as Map);
            final level = (risk['severity'] ?? risk['label'] ?? 'Informational').toString();
            return Card(
              elevation: 0,
              margin: const EdgeInsets.only(bottom: 10),
              color: AppColors.card,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
                side: const BorderSide(color: AppColors.border),
              ),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            (risk['category'] ?? 'Clause').toString(),
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: AppColors.navy,
                            ),
                          ),
                        ),
                        Chip(
                          label: Text(level, style: const TextStyle(fontSize: 11)),
                          backgroundColor: AppColors.brassLight,
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      (risk['simplifiedExplanation'] ?? risk['reason'] ?? '').toString(),
                      style: const TextStyle(fontSize: 13.5, height: 1.4),
                    ),
                    if (risk['sourcePage'] != null) ...[
                      const SizedBox(height: 6),
                      Text(
                        'Source: Page ${risk['sourcePage']}',
                        style: const TextStyle(fontSize: 11.5, color: AppColors.textMuted),
                      ),
                    ],
                  ],
                ),
              ),
            );
          }),
      ],
    );
  }
}
