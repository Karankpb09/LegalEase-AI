import 'package:flutter/material.dart';

import '../core/constants.dart';
import '../services/api_service.dart';

class RagChatScreen extends StatefulWidget {
  final ApiService api;

  const RagChatScreen({super.key, required this.api});

  @override
  State<RagChatScreen> createState() => _RagChatScreenState();
}

class _RagChatScreenState extends State<RagChatScreen> {
  final _messageController = TextEditingController();
  final _scrollController = ScrollController();

  bool _loadingDocs = true;
  bool _sending = false;
  List<Map<String, dynamic>> _processedDocs = [];
  String? _selectedDocId;
  String? _conversationId;
  String _language = 'English';
  List<Map<String, dynamic>> _messages = [];

  static const _starterQuestions = [
    'What is this document about?',
    'What are my main obligations?',
    'What is the notice period and termination clause?',
    'Are there any penalties or fees?',
  ];

  @override
  void initState() {
    super.initState();
    _language = (widget.api.user?['preferredLanguage'] ?? 'English').toString();
    _loadDocs();
  }

  @override
  void dispose() {
    _messageController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  Future<void> _loadDocs() async {
    setState(() => _loadingDocs = true);
    try {
      final docs = await widget.api.getDocuments(limit: 50);
      final processed = docs
          .where((d) => d['processingStatus'] == 'processed')
          .toList();
      if (!mounted) return;
      setState(() {
        _processedDocs = processed;
        if (processed.isNotEmpty) {
          _selectedDocId ??= processed.first['_id'].toString();
        }
      });
      if (_selectedDocId != null) {
        await _loadHistory(_selectedDocId!);
      }
    } finally {
      if (mounted) setState(() => _loadingDocs = false);
    }
  }

  Future<void> _loadHistory(String docId) async {
    try {
      final convs = await widget.api.getChatHistory(docId);
      if (!mounted) return;
      if (convs.isNotEmpty) {
        final latest = convs.first;
        final msgs = (latest['messages'] as List?) ?? [];
        setState(() {
          _conversationId = latest['_id']?.toString();
          _messages = msgs.map((m) => Map<String, dynamic>.from(m as Map)).toList();
        });
      } else {
        setState(() {
          _conversationId = null;
          _messages = [];
        });
      }
    } catch (_) {}
  }

  Future<void> _newThread() async {
    if (_selectedDocId == null) return;
    try {
      final conv = await widget.api.createConversation(_selectedDocId!);
      if (!mounted) return;
      setState(() {
        _conversationId = conv['_id']?.toString();
        _messages = [];
      });
    } on ApiException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
      }
    }
  }

  Future<void> _send([String? preset]) async {
    final text = (preset ?? _messageController.text).trim();
    if (text.isEmpty || _selectedDocId == null || _sending) return;
    if (preset == null) _messageController.clear();

    setState(() {
      _sending = true;
      _messages.add({'role': 'user', 'content': text});
    });

    try {
      final res = await widget.api.sendChatMessage(
        documentId: _selectedDocId!,
        message: text,
        conversationId: _conversationId,
        language: _language,
      );
      if (!mounted) return;
      final conv = res['conversation'] as Map?;
      final convMsgs = (conv?['messages'] as List?) ?? [];
      setState(() {
        _conversationId = conv?['_id']?.toString() ?? _conversationId;
        if (convMsgs.isNotEmpty) {
          _messages = convMsgs.map((m) => Map<String, dynamic>.from(m as Map)).toList();
        } else if (res['reply'] != null) {
          _messages.add(Map<String, dynamic>.from(res['reply'] as Map));
        }
      });
      await Future.delayed(const Duration(milliseconds: 100));
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          _messages.add({
            'role': 'assistant',
            'content': 'Error: ${e.message}',
          });
        });
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loadingDocs) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_processedDocs.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.chat_bubble_outline_rounded, size: 48, color: AppColors.textMuted),
              const SizedBox(height: 12),
              const Text(
                'No processed documents ready for RAG chat yet. Upload and process a PDF/DOCX first.',
                textAlign: TextAlign.center,
                style: TextStyle(color: AppColors.textMuted),
              ),
              const SizedBox(height: 12),
              OutlinedButton(onPressed: _loadDocs, child: const Text('Refresh')),
            ],
          ),
        ),
      );
    }

    return Column(
      children: [
        Container(
          color: AppColors.card,
          padding: const EdgeInsets.fromLTRB(12, 10, 12, 10),
          child: Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<String>(
                  initialValue: _selectedDocId,
                  isExpanded: true,
                  decoration: const InputDecoration(
                    labelText: 'Document',
                    contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                  ),
                  items: _processedDocs
                      .map(
                        (d) => DropdownMenuItem<String>(
                          value: d['_id'].toString(),
                          child: Text(
                            (d['title'] ?? 'Document').toString(),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      )
                      .toList(),
                  onChanged: (val) {
                    if (val != null) {
                      setState(() => _selectedDocId = val);
                      _loadHistory(val);
                    }
                  },
                ),
              ),
              const SizedBox(width: 8),
              DropdownButton<String>(
                value: _language,
                items: AppConstants.languages
                    .map((l) => DropdownMenuItem(value: l, child: Text(l)))
                    .toList(),
                onChanged: (v) {
                  if (v != null) setState(() => _language = v);
                },
              ),
              IconButton(
                tooltip: 'New Conversation',
                onPressed: _newThread,
                icon: const Icon(Icons.add_comment_outlined, color: AppColors.navy),
              ),
            ],
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: _messages.isEmpty
              ? ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    const Text(
                      'Try asking about this document:',
                      style: TextStyle(fontWeight: FontWeight.w600, color: AppColors.navy),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: _starterQuestions
                          .map(
                            (q) => ActionChip(
                              label: Text(q, style: const TextStyle(fontSize: 12)),
                              onPressed: () => _send(q),
                            ),
                          )
                          .toList(),
                    ),
                  ],
                )
              : ListView.builder(
                  controller: _scrollController,
                  padding: const EdgeInsets.all(14),
                  itemCount: _messages.length + (_sending ? 1 : 0),
                  itemBuilder: (context, index) {
                    if (_sending && index == _messages.length) {
                      return const Align(
                        alignment: Alignment.centerLeft,
                        child: Padding(
                          padding: EdgeInsets.symmetric(vertical: 8),
                          child: Text(
                            'Retrieving document chunks & generating grounded answer...',
                            style: TextStyle(
                              fontSize: 12,
                              fontStyle: FontStyle.italic,
                              color: AppColors.textMuted,
                            ),
                          ),
                        ),
                      );
                    }
                    final msg = _messages[index];
                    final isUser = msg['role'] == 'user';
                    final citations = (msg['citations'] as List?) ?? [];

                    return Align(
                      alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 10),
                        padding: const EdgeInsets.all(12),
                        constraints: BoxConstraints(
                          maxWidth: MediaQuery.of(context).size.width * 0.82,
                        ),
                        decoration: BoxDecoration(
                          color: isUser ? AppColors.navy : AppColors.card,
                          borderRadius: BorderRadius.circular(14),
                          border: isUser ? null : Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              (msg['content'] ?? '').toString(),
                              style: TextStyle(
                                fontSize: 13.5,
                                height: 1.45,
                                color: isUser ? Colors.white : AppColors.textPrimary,
                              ),
                            ),
                            if (citations.isNotEmpty) ...[
                              const SizedBox(height: 8),
                              Wrap(
                                spacing: 6,
                                runSpacing: 4,
                                children: citations.map((c) {
                                  final cit = Map<String, dynamic>.from(c as Map);
                                  return Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 8,
                                      vertical: 3,
                                    ),
                                    decoration: BoxDecoration(
                                      color: AppColors.brassLight,
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                    child: Text(
                                      'Page ${cit['pageNumber'] ?? '?'}',
                                      style: const TextStyle(
                                        fontSize: 10.5,
                                        fontWeight: FontWeight.w600,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                  );
                                }).toList(),
                              ),
                            ],
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
        Container(
          color: AppColors.card,
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 10),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _messageController,
                  textInputAction: TextInputAction.send,
                  onSubmitted: (_) => _send(),
                  decoration: const InputDecoration(
                    hintText: 'Ask about obligations, clauses, fees...',
                    contentPadding: EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: _sending ? null : () => _send(),
                style: IconButton.styleFrom(backgroundColor: AppColors.navy),
                icon: const Icon(Icons.send_rounded),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
