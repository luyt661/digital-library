import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/app_config.dart';

class ApiException implements Exception {
  const ApiException(this.message, {this.statusCode});

  final String message;
  final int? statusCode;

  @override
  String toString() => message;
}

class ApiClient {
  ApiClient({http.Client? client, String? baseUrl})
      : _client = client ?? http.Client(),
        _baseUrl = baseUrl ?? AppConfig.apiBaseUrl;

  final http.Client _client;
  final String _baseUrl;

  Future<dynamic> get(String path, {String? token}) =>
      _send('GET', path, token: token);

  Future<dynamic> post(
    String path, {
    Object? body,
    String? token,
    Map<String, String>? headers,
  }) =>
      _send('POST', path, body: body, token: token, headers: headers);

  Future<dynamic> patch(
    String path, {
    Object? body,
    String? token,
  }) =>
      _send('PATCH', path, body: body, token: token);

  Future<dynamic> multipartPost(
    String path, {
    required List<int> bytes,
    required String fileName,
    String? token,
  }) async {
    final request = http.MultipartRequest('POST', Uri.parse('$_baseUrl$path'));
    request.headers.addAll({
      'Accept': 'application/json',
      if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
    });
    request.files.add(
      http.MultipartFile.fromBytes('file', bytes, filename: fileName),
    );

    try {
      final streamed =
          await request.send().timeout(const Duration(seconds: 20));
      return _decodeResponse(await http.Response.fromStream(streamed));
    } on TimeoutException {
      throw const ApiException('The server took too long to respond.');
    } on FormatException {
      throw const ApiException('The server returned unreadable data.');
    } on ApiException {
      rethrow;
    } catch (_) {
      throw const ApiException(
        'Cannot reach the library server. Check Docker and try again.',
      );
    }
  }

  Future<dynamic> _send(
    String method,
    String path, {
    Object? body,
    String? token,
    Map<String, String>? headers,
  }) async {
    final request = http.Request(method, Uri.parse('$_baseUrl$path'));
    request.headers.addAll({
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
      ...?headers,
    });
    if (body != null) request.body = jsonEncode(body);

    try {
      final streamed =
          await _client.send(request).timeout(const Duration(seconds: 12));
      return _decodeResponse(await http.Response.fromStream(streamed));
    } on TimeoutException {
      throw const ApiException('The server took too long to respond.');
    } on FormatException {
      throw const ApiException('The server returned unreadable data.');
    } on ApiException {
      rethrow;
    } catch (_) {
      throw const ApiException(
        'Cannot reach the library server. Check Docker and try again.',
      );
    }
  }

  dynamic _decodeResponse(http.Response response) {
    final decoded = response.body.isEmpty ? null : jsonDecode(response.body);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      final message = decoded is Map<String, dynamic>
          ? (decoded['message'] ?? decoded['error'])?.toString()
          : null;
      throw ApiException(
        message ?? 'Request failed (${response.statusCode}).',
        statusCode: response.statusCode,
      );
    }
    return decoded;
  }
}
