import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../core/constants.dart';

class ApiException implements Exception {
  final int statusCode;
  final String message;
  final String? code;

  ApiException({
    required this.statusCode,
    required this.message,
    this.code,
  });

  @override
  String toString() => message;
}

class ApiService extends ChangeNotifier {
  static const _tokenKey = 'legalease_jwt_token';
  static const _baseUrlKey = 'legalease_api_base_url';
  static const _lastActivityKey = 'legalease_last_activity_ms';

  String _baseUrl = AppConstants.defaultApiBaseUrl;
  String? _token;
  Map<String, dynamic>? _user;
  bool _initialized = false;
  String? _sessionNotice;
  Timer? _inactivityTimer;

  String get baseUrl => _baseUrl;
  String? get token => _token;
  Map<String, dynamic>? get user => _user;
  bool get isAuthenticated => _token != null && _token!.isNotEmpty && _user != null;
  bool get initialized => _initialized;
  String? get sessionNotice => _sessionNotice;

  void clearSessionNotice() {
    _sessionNotice = null;
    notifyListeners();
  }

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final savedUrl = prefs.getString(_baseUrlKey);
    if (savedUrl != null && savedUrl.trim().isNotEmpty) {
      _baseUrl = _normalizeBaseUrl(savedUrl);
    }

    final savedToken = prefs.getString(_tokenKey);
    final lastActivityMs = prefs.getInt(_lastActivityKey);

    if (savedToken != null && savedToken.isNotEmpty) {
      if (lastActivityMs != null) {
        final elapsed = DateTime.now().millisecondsSinceEpoch - lastActivityMs;
        if (elapsed >= AppConstants.inactivityTimeout.inMilliseconds) {
          await logout(notice: 'Signed out after 30 minutes of inactivity.');
          _initialized = true;
          notifyListeners();
          return;
        }
      }

      _token = savedToken;
      try {
        final data = await _request('GET', '/auth/me');
        _user = Map<String, dynamic>.from(data['user'] ?? {});
        await touchActivity();
      } catch (_) {
        await logout();
      }
    }

    _initialized = true;
    notifyListeners();
  }

  String _normalizeBaseUrl(String raw) {
    var cleaned = raw.trim();
    while (cleaned.endsWith('/')) {
      cleaned = cleaned.substring(0, cleaned.length - 1);
    }
    if (!cleaned.endsWith('/api')) {
      cleaned = '$cleaned/api';
    }
    return cleaned;
  }

  Future<void> setBaseUrl(String url) async {
    _baseUrl = _normalizeBaseUrl(url);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, _baseUrl);
    notifyListeners();
  }

  Future<void> touchActivity() async {
    if (_token == null) return;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_lastActivityKey, DateTime.now().millisecondsSinceEpoch);
    _restartInactivityTimer();
  }

  void _restartInactivityTimer() {
    _inactivityTimer?.cancel();
    if (_token == null) return;
    _inactivityTimer = Timer(AppConstants.inactivityTimeout, () {
      logout(notice: 'Signed out after 30 minutes of inactivity.');
    });
  }

  Future<void> _persistSession(String token, Map<String, dynamic> user) async {
    _token = token;
    _user = user;
    _sessionNotice = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
    await prefs.setInt(_lastActivityKey, DateTime.now().millisecondsSinceEpoch);
    _restartInactivityTimer();
    notifyListeners();
  }

  Future<void> logout({String? notice}) async {
    _inactivityTimer?.cancel();
    _token = null;
    _user = null;
    _sessionNotice = notice;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
    await prefs.remove(_lastActivityKey);
    notifyListeners();
  }

  Map<String, String> _headers({bool jsonBody = true}) {
    final headers = <String, String>{};
    if (jsonBody) {
      headers['Content-Type'] = 'application/json';
    }
    if (_token != null && _token!.isNotEmpty) {
      headers['Authorization'] = 'Bearer $_token';
    }
    return headers;
  }

  Future<Map<String, dynamic>> _request(
    String method,
    String path, {
    Map<String, dynamic>? body,
    Duration timeout = const Duration(seconds: 30),
  }) async {
    final uri = Uri.parse('$_baseUrl$path');
    http.Response response;
    try {
      switch (method) {
        case 'GET':
          response = await http.get(uri, headers: _headers(jsonBody: false)).timeout(timeout);
          break;
        case 'POST':
          response = await http
              .post(uri, headers: _headers(), body: jsonEncode(body ?? {}))
              .timeout(timeout);
          break;
        case 'PUT':
          response = await http
              .put(uri, headers: _headers(), body: jsonEncode(body ?? {}))
              .timeout(timeout);
          break;
        case 'DELETE':
          response = await http.delete(uri, headers: _headers(jsonBody: false)).timeout(timeout);
          break;
        default:
          throw UnsupportedError('HTTP method $method not supported');
      }
    } on TimeoutException {
      throw ApiException(
        statusCode: 408,
        message: 'Server timed out. If using Render free tier, wait ~45s for wake-up and retry.',
      );
    } on SocketException {
      throw ApiException(
        statusCode: 0,
        message: 'Unable to connect to $_baseUrl. Check internet or Backend URL.',
      );
    } catch (e) {
      throw ApiException(statusCode: 0, message: e.toString());
    }

    Map<String, dynamic> decoded = {};
    if (response.body.isNotEmpty) {
      try {
        decoded = Map<String, dynamic>.from(jsonDecode(response.body) as Map);
      } catch (_) {
        decoded = {'message': response.body};
      }
    }

    if (response.statusCode == 401 && path != '/auth/login' && path != '/auth/register') {
      await logout(notice: 'Session expired. Please sign in again.');
    }

    if (response.statusCode < 200 || response.statusCode >= 300 || decoded['success'] == false) {
      throw ApiException(
        statusCode: response.statusCode,
        message: (decoded['message'] ?? 'Request failed (${response.statusCode})').toString(),
        code: decoded['code']?.toString(),
      );
    }

    await touchActivity();
    return Map<String, dynamic>.from(decoded['data'] ?? decoded);
  }

  // Auth
  Future<void> login(String email, String password) async {
    final data = await _request(
      'POST',
      '/auth/login',
      body: {'email': email.trim(), 'password': password},
      timeout: const Duration(seconds: 45),
    );
    await _persistSession(
      data['token'] as String,
      Map<String, dynamic>.from(data['user'] as Map),
    );
  }

  Future<void> register({
    required String name,
    required String email,
    required String password,
    String preferredLanguage = 'English',
  }) async {
    final data = await _request(
      'POST',
      '/auth/register',
      body: {
        'name': name.trim(),
        'email': email.trim(),
        'password': password,
        'preferredLanguage': preferredLanguage,
      },
      timeout: const Duration(seconds: 45),
    );
    await _persistSession(
      data['token'] as String,
      Map<String, dynamic>.from(data['user'] as Map),
    );
  }

  // Dashboard
  Future<Map<String, dynamic>> getDashboardStats() => _request('GET', '/dashboard/stats');

  Future<Map<String, dynamic>> getRecentActivity() =>
      _request('GET', '/dashboard/recent-activity');

  // Documents
  Future<List<Map<String, dynamic>>> getDocuments({
    int page = 1,
    int limit = 25,
    String? category,
    String? search,
  }) async {
    final params = <String, String>{
      'page': '$page',
      'limit': '$limit',
    };
    if (category != null && category.isNotEmpty && category != 'All') {
      params['category'] = category;
    }
    if (search != null && search.trim().isNotEmpty) {
      params['search'] = search.trim();
    }
    final query = Uri(queryParameters: params).query;
    final data = await _request('GET', '/documents?$query');
    final list = (data['documents'] as List?) ?? [];
    return list.map((e) => Map<String, dynamic>.from(e as Map)).toList();
  }

  Future<Map<String, dynamic>> getDocumentById(String id) async {
    final data = await _request('GET', '/documents/$id');
    return Map<String, dynamic>.from(data['document'] as Map);
  }

  Future<Map<String, dynamic>> uploadDocument({
    required File file,
    required String title,
    required String category,
    String description = '',
  }) async {
    final uri = Uri.parse('$_baseUrl/documents/upload');
    final request = http.MultipartRequest('POST', uri);
    if (_token != null) {
      request.headers['Authorization'] = 'Bearer $_token';
    }
    request.fields['title'] = title.trim();
    request.fields['category'] = category;
    request.fields['description'] = description.trim();
    request.fields['syncProcess'] = 'true';
    request.files.add(await http.MultipartFile.fromPath('file', file.path));

    try {
      final streamed = await request.send().timeout(const Duration(seconds: 120));
      final response = await http.Response.fromStream(streamed);
      final decoded = Map<String, dynamic>.from(jsonDecode(response.body) as Map);
      if (response.statusCode < 200 ||
          response.statusCode >= 300 ||
          decoded['success'] == false) {
        throw ApiException(
          statusCode: response.statusCode,
          message: (decoded['message'] ?? 'Upload failed').toString(),
          code: decoded['code']?.toString(),
        );
      }
      await touchActivity();
      final data = Map<String, dynamic>.from(decoded['data'] ?? {});
      return Map<String, dynamic>.from(data['document'] as Map);
    } on TimeoutException {
      throw ApiException(
        statusCode: 408,
        message: 'Upload or AI indexing timed out. Check My Documents for status.',
      );
    } on SocketException {
      throw ApiException(
        statusCode: 0,
        message: 'Network error while uploading file to $_baseUrl.',
      );
    }
  }

  Future<Map<String, dynamic>> processDocument(String id) async {
    final data = await _request(
      'POST',
      '/documents/$id/process',
      timeout: const Duration(seconds: 120),
    );
    return Map<String, dynamic>.from(data['document'] as Map);
  }

  Future<void> deleteDocument(String id) async {
    await _request('DELETE', '/documents/$id');
  }

  // Analysis (Simplification & Risk Detection)
  Future<Map<String, dynamic>> getDocumentAnalysis(String documentId) =>
      _request('GET', '/analysis/$documentId');

  Future<Map<String, dynamic>> simplifyDocument({
    required String documentId,
    required String language,
    required String explanationLevel,
    bool forceRefresh = false,
  }) async {
    final data = await _request(
      'POST',
      '/analysis/$documentId/simplify',
      body: {
        'language': language,
        'explanationLevel': explanationLevel,
        'forceRefresh': forceRefresh,
      },
      timeout: const Duration(seconds: 120),
    );
    return Map<String, dynamic>.from(data['analysis'] as Map);
  }

  Future<Map<String, dynamic>> detectRisks({
    required String documentId,
    required String language,
    bool forceRefresh = false,
  }) async {
    final data = await _request(
      'POST',
      '/analysis/$documentId/risks',
      body: {
        'language': language,
        'forceRefresh': forceRefresh,
      },
      timeout: const Duration(seconds: 120),
    );
    return Map<String, dynamic>.from(data['analysis'] as Map);
  }

  // RAG Chat
  Future<List<Map<String, dynamic>>> getChatHistory(String documentId) async {
    final data = await _request('GET', '/chat/$documentId/history');
    final list = (data['conversations'] as List?) ?? [];
    return list.map((e) => Map<String, dynamic>.from(e as Map)).toList();
  }

  Future<Map<String, dynamic>> createConversation(String documentId) async {
    final data = await _request('POST', '/chat/$documentId/new');
    return Map<String, dynamic>.from(data['conversation'] as Map);
  }

  Future<Map<String, dynamic>> sendChatMessage({
    required String documentId,
    required String message,
    String? conversationId,
    String language = 'English',
  }) async {
    return _request(
      'POST',
      '/chat/$documentId/message',
      body: {
        'message': message.trim(),
        'conversationId': ?conversationId,
        'language': language,
      },
      timeout: const Duration(seconds: 120),
    );
  }

  // Glossary
  Future<Map<String, dynamic>> getGlossary({
    String language = 'English',
    String category = 'All',
    String? search,
  }) async {
    if (search != null && search.trim().isNotEmpty) {
      final q = Uri(queryParameters: {
        'q': search.trim(),
        'language': language,
      }).query;
      return _request('GET', '/glossary/search?$q');
    }
    final q = Uri(queryParameters: {
      'language': language,
      if (category != 'All') 'category': category,
    }).query;
    return _request('GET', '/glossary?$q');
  }

  // Settings
  Future<Map<String, dynamic>> updateSettings({
    String? name,
    String? preferredLanguage,
    String? preferredExplanationLevel,
  }) async {
    final trimmedName = name?.trim();
    final data = await _request(
      'PUT',
      '/settings',
      body: {
        'name': ?trimmedName,
        'preferredLanguage': ?preferredLanguage,
        'preferredExplanationLevel': ?preferredExplanationLevel,
      },
    );
    _user = Map<String, dynamic>.from(data['user'] as Map);
    notifyListeners();
    return _user!;
  }
}
