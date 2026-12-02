import 'package:flutter/foundation.dart' hide Category;

import '../../catalog/domain/book.dart';
import '../data/library_repository.dart';
import '../domain/library_models.dart';

class LibraryController extends ChangeNotifier {
  LibraryController({
    required this.repository,
    required this.memberId,
    required this.token,
    required this.adminMode,
  });

  final LibraryRepository repository;
  final int memberId;
  final String token;
  final bool adminMode;

  bool loading = true;
  String? error;
  List<Book> books = const [];
  List<Category> categories = const [];
  List<Author> authors = const [];
  List<Loan> loans = const [];
  List<LibraryNotification> notifications = const [];
  List<MemberSummary> members = const [];
  List<FinePolicy> finePolicies = const [];

  Map<int, Book> get booksById => {for (final book in books) book.id: book};
  Map<int, String> get authorNames =>
      {for (final author in authors) author.id: author.name};
  int get activeLoans => loans
      .expand((loan) => loan.items)
      .where((item) => item.status != 'RETURNED')
      .length;
  int get overdueLoans =>
      loans.expand((loan) => loan.items).where((item) => item.isOverdue).length;
  int get unreadNotifications =>
      notifications.where((item) => item.isUnread).length;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final base = await Future.wait([
        repository.getBooks(),
        repository.getCategories(),
        repository.getAuthors(),
      ]);
      books = base[0] as List<Book>;
      categories = base[1] as List<Category>;
      authors = base[2] as List<Author>;

      if (adminMode) {
        try {
          members = await repository.getMembers(token);
        } catch (_) {
          members = const [];
        }
        try {
          finePolicies = await repository.getFinePolicies(token);
        } catch (_) {
          finePolicies = const [];
        }
      } else {
        final memberData = await Future.wait([
          repository.getLoans(memberId, token),
          repository.getNotifications(memberId, token),
        ]);
        loans = memberData[0] as List<Loan>;
        notifications = memberData[1] as List<LibraryNotification>;
      }
    } catch (failure) {
      error = failure.toString();
    } finally {
      loading = false;
      notifyListeners();
    }
  }

  Future<void> renew(int loanId, int itemId) async {
    final updated = await repository.renewLoanItem(loanId, itemId, token);
    loans = [
      for (final loan in loans)
        if (loan.id == loanId) updated else loan,
    ];
    notifyListeners();
  }

  Future<void> markRead(int notificationId) async {
    final updated =
        await repository.markNotificationRead(notificationId, token);
    notifications = [
      for (final item in notifications)
        if (item.id == notificationId) updated else item,
    ];
    notifyListeners();
  }
}
