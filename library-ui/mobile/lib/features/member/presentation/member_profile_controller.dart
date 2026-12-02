import 'package:flutter/foundation.dart';

import '../../../core/models/user_profile.dart';
import '../../../core/session/session_controller.dart';
import '../data/member_profile_repository.dart';

class MemberProfileController extends ChangeNotifier {
  MemberProfileController({
    required MemberProfileRepository repository,
    required SessionController session,
  })  : _repository = repository,
        _session = session,
        profile = session.user!;

  final MemberProfileRepository _repository;
  final SessionController _session;

  UserProfile profile;
  bool loading = true;
  bool editing = false;
  bool saving = false;
  bool uploading = false;
  String? error;
  String? success;

  String get token => _session.token!;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      await _apply(await _repository.getProfile(token));
    } catch (exception) {
      error = exception.toString();
    } finally {
      loading = false;
      notifyListeners();
    }
  }

  void beginEditing() {
    editing = true;
    error = null;
    success = null;
    notifyListeners();
  }

  void cancelEditing() {
    editing = false;
    error = null;
    success = null;
    notifyListeners();
  }

  Future<bool> save({
    required String fullName,
    required String phone,
    required String? dateOfBirth,
    required String gender,
  }) async {
    final normalizedName = fullName.trim();
    if (normalizedName.length < 2) {
      error = 'Full name must contain at least 2 characters.';
      notifyListeners();
      return false;
    }

    saving = true;
    error = null;
    success = null;
    notifyListeners();
    try {
      await _apply(
        await _repository.updateProfile(
          token,
          fullName: normalizedName,
          phone: phone.trim(),
          dateOfBirth: dateOfBirth,
          gender: gender,
        ),
      );
      editing = false;
      success = 'Profile updated successfully.';
      return true;
    } catch (exception) {
      error = exception.toString();
      return false;
    } finally {
      saving = false;
      notifyListeners();
    }
  }

  Future<void> uploadAvatar({
    required List<int> bytes,
    required String fileName,
  }) async {
    uploading = true;
    error = null;
    success = null;
    notifyListeners();
    try {
      await _apply(
        await _repository.uploadAvatar(
          token,
          bytes: bytes,
          fileName: fileName,
        ),
      );
      success = 'Profile image updated successfully.';
    } catch (exception) {
      error = exception.toString();
    } finally {
      uploading = false;
      notifyListeners();
    }
  }

  Future<void> _apply(UserProfile nextProfile) async {
    profile = nextProfile;
    await _session.updateUser(nextProfile);
  }
}
