import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lab1/core/models/user_profile.dart';
import 'package:lab1/core/session/session_controller.dart';
import 'package:lab1/core/session/session_store.dart';
import 'package:lab1/core/theme/app_theme.dart';
import 'package:lab1/features/admin/presentation/admin_shell.dart';
import 'package:lab1/features/auth/data/auth_repository.dart';
import 'package:lab1/features/catalog/domain/book.dart';
import 'package:lab1/features/library/data/library_repository.dart';
import 'package:lab1/features/library/domain/library_models.dart';
import 'package:provider/provider.dart';

void main() {
  testWidgets('admin sidebar exposes a labeled Logout action', (tester) async {
    tester.view.physicalSize = const Size(1440, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    final session = SessionController(
      authRepository: _FakeAuthRepository(),
      store: _MemorySessionStore(),
    )
      ..status = SessionStatus.signedIn
      ..token = 'admin-token'
      ..user = const UserProfile(
        memberId: 1,
        email: 'admin@gmail.com',
        fullName: 'Library Admin',
        role: 'ADMIN',
      );

    await tester.pumpWidget(
      MultiProvider(
        providers: [
          ChangeNotifierProvider.value(value: session),
          Provider<LibraryRepository>.value(value: _FakeLibraryRepository()),
        ],
        child: MaterialApp(
          theme: AppTheme.light,
          home: const _SessionHarness(),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.widgetWithText(OutlinedButton, 'Logout'), findsOneWidget);
    await tester.tap(find.widgetWithText(OutlinedButton, 'Logout'));
    await tester.pump();

    expect(session.status, SessionStatus.signedOut);
    expect(session.user, isNull);
    expect(session.token, isNull);
    expect(find.text('Signed out'), findsOneWidget);
  });
}

class _SessionHarness extends StatelessWidget {
  const _SessionHarness();

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    if (session.status == SessionStatus.signedOut) {
      return const Scaffold(body: Center(child: Text('Signed out')));
    }
    return const AdminShell();
  }
}

class _FakeAuthRepository implements AuthRepository {
  @override
  Future<AuthResult> login(String email, String password) =>
      throw UnimplementedError();

  @override
  Future<AuthResult> loginWithGoogle(String idToken) =>
      throw UnimplementedError();

  @override
  Future<UserProfile> me(String token) => throw UnimplementedError();
}

class _MemorySessionStore implements SessionStore {
  @override
  Future<void> clear() async {}

  @override
  Future<StoredSession?> read() async => null;

  @override
  Future<void> write(String token, UserProfile user) async {}
}

class _FakeLibraryRepository implements LibraryRepository {
  @override
  Future<List<Author>> getAuthors() async => const [];

  @override
  Future<List<Book>> getBooks() async => const [];

  @override
  Future<List<Category>> getCategories() async => const [];

  @override
  Future<List<FinePolicy>> getFinePolicies(String token) async => const [];

  @override
  Future<List<Loan>> getLoans(int memberId, String token) async => const [];

  @override
  Future<List<MemberSummary>> getMembers(String token) async => const [];

  @override
  Future<List<LibraryNotification>> getNotifications(
    int memberId,
    String token,
  ) async =>
      const [];

  @override
  Future<LibraryNotification> markNotificationRead(int id, String token) =>
      throw UnimplementedError();

  @override
  Future<Loan> renewLoanItem(int loanId, int itemId, String token) =>
      throw UnimplementedError();
}
