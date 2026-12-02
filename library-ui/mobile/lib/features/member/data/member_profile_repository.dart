import '../../../core/models/user_profile.dart';
import '../../../core/network/api_client.dart';

abstract class MemberProfileRepository {
  Future<UserProfile> getProfile(String token);

  Future<UserProfile> updateProfile(
    String token, {
    required String fullName,
    required String phone,
    required String? dateOfBirth,
    required String gender,
  });

  Future<UserProfile> uploadAvatar(
    String token, {
    required List<int> bytes,
    required String fileName,
  });
}

class ApiMemberProfileRepository implements MemberProfileRepository {
  ApiMemberProfileRepository(this._client);

  final ApiClient _client;

  UserProfile _profile(dynamic data) =>
      UserProfile.fromJson(Map<String, dynamic>.from(data as Map));

  @override
  Future<UserProfile> getProfile(String token) async =>
      _profile(await _client.get('/api/members/me', token: token));

  @override
  Future<UserProfile> updateProfile(
    String token, {
    required String fullName,
    required String phone,
    required String? dateOfBirth,
    required String gender,
  }) async =>
      _profile(
        await _client.patch(
          '/api/members/me',
          token: token,
          body: {
            'fullName': fullName,
            'phone': phone,
            'dateOfBirth': dateOfBirth,
            'gender': gender,
          },
        ),
      );

  @override
  Future<UserProfile> uploadAvatar(
    String token, {
    required List<int> bytes,
    required String fileName,
  }) async =>
      _profile(
        await _client.multipartPost(
          '/api/members/me/avatar',
          token: token,
          bytes: bytes,
          fileName: fileName,
        ),
      );
}
