import 'package:flutter/foundation.dart';

import '../../features/auth/data/auth_repository.dart';
import '../models/user_profile.dart';
import 'session_store.dart';

enum SessionStatus { restoring, signedOut, signedIn }

class SessionController extends ChangeNotifier {
  SessionController({
    required AuthRepository authRepository,
    required SessionStore store,
  })  : _authRepository = authRepository,
        _store = store;

  final AuthRepository _authRepository;
  final SessionStore _store;

  SessionStatus status = SessionStatus.restoring;
  UserProfile? user;
  String? token;

  static bool hasAdminAccess(UserProfile user) => user.isAdmin;
  static bool hasMemberAccess(UserProfile user) => user.isMember;

  Future<void> restore() async {
    final stored = await _store.read();
    if (stored == null) {
      status = SessionStatus.signedOut;
      notifyListeners();
      return;
    }
    try {
      final freshUser = await _authRepository.me(stored.token);
      token = stored.token;
      user = freshUser;
      status = SessionStatus.signedIn;
      await _store.write(stored.token, freshUser);
    } catch (_) {
      await _store.clear();
      status = SessionStatus.signedOut;
    }
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    await _accept(await _authRepository.login(email, password));
  }

  Future<void> loginWithGoogle(String idToken) async {
    await _accept(await _authRepository.loginWithGoogle(idToken));
  }

  Future<void> _accept(AuthResult result) async {
    token = result.token;
    user = result.user;
    status = SessionStatus.signedIn;
    await _store.write(result.token, result.user);
    notifyListeners();
  }

  Future<void> logout() async {
    token = null;
    user = null;
    status = SessionStatus.signedOut;
    await _store.clear();
    notifyListeners();
  }

  Future<void> updateUser(UserProfile profile) async {
    final currentToken = token;
    if (currentToken == null || currentToken.isEmpty) return;
    user = profile;
    await _store.write(currentToken, profile);
    notifyListeners();
  }
}
