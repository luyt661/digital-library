import '../../../core/models/user_profile.dart';
import '../../../core/network/api_client.dart';

class AuthResult {
  const AuthResult({required this.token, required this.user});

  final String token;
  final UserProfile user;

  factory AuthResult.fromJson(Map<String, dynamic> json) {
    final user = Map<String, dynamic>.from(json['user'] as Map? ?? const {});
    user['role'] ??= json['role'];
    return AuthResult(
      token: json['accessToken']?.toString() ?? '',
      user: UserProfile.fromJson(user),
    );
  }
}

abstract class AuthRepository {
  Future<AuthResult> login(String email, String password);
  Future<AuthResult> loginWithGoogle(String idToken);
  Future<UserProfile> me(String token);
}

class ApiAuthRepository implements AuthRepository {
  ApiAuthRepository(this._client);

  final ApiClient _client;

  @override
  Future<AuthResult> login(String email, String password) async {
    final data = await _client.post(
      '/api/auth/login',
      body: {'email': email, 'password': password},
    );
    return AuthResult.fromJson(Map<String, dynamic>.from(data as Map));
  }

  @override
  Future<AuthResult> loginWithGoogle(String idToken) async {
    final data = await _client.post(
      '/api/auth/google',
      body: {'idToken': idToken},
    );
    return AuthResult.fromJson(Map<String, dynamic>.from(data as Map));
  }

  @override
  Future<UserProfile> me(String token) async {
    final data = await _client.get('/api/auth/me', token: token);
    return UserProfile.fromJson(Map<String, dynamic>.from(data as Map));
  }
}
