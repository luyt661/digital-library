import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lab1/core/theme/app_theme.dart';
import 'package:lab1/features/admin/presentation/admin_dashboard_screen.dart';
import 'package:lab1/features/catalog/domain/book.dart';
import 'package:lab1/features/library/data/library_repository.dart';
import 'package:lab1/features/library/domain/library_models.dart';
import 'package:lab1/features/library/presentation/library_controller.dart';
import 'package:lab1/features/member/presentation/member_home_screen.dart';

void main() {
  late LibraryController controller;

  setUp(() {
    controller = LibraryController(
      repository: _FakeRepository(),
      memberId: 1,
      token: 'token',
      adminMode: false,
    )
      ..loading = false
      ..books = const [
        Book(
          id: 1,
          isbn: '978-1',
          title: 'Clean Architecture',
          language: 'English',
          type: 'PHYSICAL',
          status: 'ACTIVE',
          authorId: 1,
          publisherId: 1,
          categoryId: 1,
        ),
      ]
      ..categories = const [
        Category(id: 1, name: 'Computer Science'),
      ]
      ..authors = const [
        Author(id: 1, name: 'Robert C. Martin'),
      ];
  });

  tearDown(() => controller.dispose());

  for (final size in [const Size(390, 844), const Size(1440, 1000)]) {
    testWidgets('member home has no overflow at ${size.width}px',
        (tester) async {
      tester.view.physicalSize = size;
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.light,
          home: Scaffold(
            body: MemberHomeScreen(
              controller: controller,
              memberName: 'John Doe',
              onExplore: () {},
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Welcome back, John!'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('admin dashboard has no overflow at ${size.width}px',
        (tester) async {
      tester.view.physicalSize = size;
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.light,
          home: Scaffold(
            body: AdminDashboardScreen(controller: controller),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('Good morning, Librarian'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  }
}

class _FakeRepository implements LibraryRepository {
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
          int memberId, String token) async =>
      const [];

  @override
  Future<LibraryNotification> markNotificationRead(
          int id, String token) async =>
      throw UnimplementedError();

  @override
  Future<Loan> renewLoanItem(int loanId, int itemId, String token) async =>
      throw UnimplementedError();
}
