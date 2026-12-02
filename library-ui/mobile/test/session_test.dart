import 'package:flutter_test/flutter_test.dart';
import 'package:lab1/core/models/user_profile.dart';
import 'package:lab1/core/session/session_controller.dart';

void main() {
  test('admin and librarian roles select the admin experience', () {
    const admin = UserProfile(
      memberId: 1,
      email: 'admin@library.com',
      fullName: 'System Administrator',
      role: 'ADMIN',
    );
    const member = UserProfile(
      memberId: 2,
      email: 'member@library.com',
      fullName: 'Library Member',
      role: 'MEMBER',
    );
    const librarian = UserProfile(
      memberId: 3,
      email: 'librarian@library.com',
      fullName: 'Library Staff',
      role: 'LIBRARIAN',
    );
    const unknown = UserProfile(
      memberId: 4,
      email: 'unknown@library.com',
      fullName: 'Unknown Role',
      role: 'SUPPORT',
    );

    expect(SessionController.hasAdminAccess(admin), isTrue);
    expect(SessionController.hasAdminAccess(librarian), isTrue);
    expect(SessionController.hasAdminAccess(member), isFalse);
    expect(SessionController.hasAdminAccess(unknown), isFalse);
    expect(SessionController.hasMemberAccess(member), isTrue);
    expect(SessionController.hasMemberAccess(admin), isFalse);
    expect(SessionController.hasMemberAccess(librarian), isFalse);
    expect(SessionController.hasMemberAccess(unknown), isFalse);
  });

  test('role values from the backend are normalized', () {
    final librarian = UserProfile.fromJson(const {
      'memberId': 3,
      'email': 'librarian@library.com',
      'fullName': 'Library Staff',
      'role': ' librarian ',
    });

    expect(librarian.role, 'LIBRARIAN');
    expect(librarian.isAdmin, isTrue);
  });
}
