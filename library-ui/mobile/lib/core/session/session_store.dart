import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../models/user_profile.dart';

class StoredSession {
  const StoredSession(this.token, this.user);

  final String token;
  final UserProfile user;
}

abstract class SessionStore {
  Future<StoredSession?> read();
  Future<void> write(String token, UserProfile user);
  Future<void> clear();
}

class SharedPreferencesSessionStore implements SessionStore {
  SharedPreferencesSessionStore(this._preferences);

  static const _tokenKey = 'library_access_token';
  static const _userKey = 'library_user';
  final SharedPreferences _preferences;

  @override
  Future<StoredSession?> read() async {
    final token = _preferences.getString(_tokenKey);
    final userJson = _preferences.getString(_userKey);
    if (token == null || userJson == null) return null;
    return StoredSession(
      token,
      UserProfile.fromJson(jsonDecode(userJson) as Map<String, dynamic>),
    );
  }

  @override
  Future<void> write(String token, UserProfile user) async {
    await _preferences.setString(_tokenKey, token);
    await _preferences.setString(_userKey, jsonEncode(user.toJson()));
  }

  @override
  Future<void> clear() async {
    await _preferences.remove(_tokenKey);
    await _preferences.remove(_userKey);
  }
}
