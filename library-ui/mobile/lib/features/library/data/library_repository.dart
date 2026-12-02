import '../../../core/network/api_client.dart';
import '../../catalog/domain/book.dart';
import '../domain/library_models.dart';

abstract class LibraryRepository {
  Future<List<Book>> getBooks();
  Future<List<Category>> getCategories();
  Future<List<Author>> getAuthors();
  Future<List<Loan>> getLoans(int memberId, String token);
  Future<List<LibraryNotification>> getNotifications(
      int memberId, String token);
  Future<Loan> renewLoanItem(int loanId, int itemId, String token);
  Future<LibraryNotification> markNotificationRead(int id, String token);
  Future<List<MemberSummary>> getMembers(String token);
  Future<List<FinePolicy>> getFinePolicies(String token);
}

class ApiLibraryRepository implements LibraryRepository {
  ApiLibraryRepository(this._client);

  final ApiClient _client;

  List<T> _list<T>(
    dynamic data,
    T Function(Map<String, dynamic>) decode,
  ) =>
      (data as List? ?? const [])
          .map((item) => decode(Map<String, dynamic>.from(item as Map)))
          .toList();

  @override
  Future<List<Book>> getBooks() async =>
      _list(await _client.get('/api/books'), Book.fromJson);

  @override
  Future<List<Category>> getCategories() async =>
      _list(await _client.get('/api/categories'), Category.fromJson);

  @override
  Future<List<Author>> getAuthors() async =>
      _list(await _client.get('/api/authors'), Author.fromJson);

  @override
  Future<List<Loan>> getLoans(int memberId, String token) async => _list(
        await _client.get('/api/loans?memberId=$memberId', token: token),
        Loan.fromJson,
      );

  @override
  Future<List<LibraryNotification>> getNotifications(
    int memberId,
    String token,
  ) async =>
      _list(
        await _client.get(
          '/api/notifications?memberId=$memberId',
          token: token,
        ),
        LibraryNotification.fromJson,
      );

  @override
  Future<Loan> renewLoanItem(int loanId, int itemId, String token) async {
    final data = await _client.patch(
      '/api/loans/$loanId/items/$itemId/renew',
      token: token,
    );
    return Loan.fromJson(Map<String, dynamic>.from(data as Map));
  }

  @override
  Future<LibraryNotification> markNotificationRead(
    int id,
    String token,
  ) async {
    final data =
        await _client.patch('/api/notifications/$id/read', token: token);
    return LibraryNotification.fromJson(
      Map<String, dynamic>.from(data as Map),
    );
  }

  @override
  Future<List<MemberSummary>> getMembers(String token) async => _list(
        await _client.get('/api/admin/members', token: token),
        MemberSummary.fromJson,
      );

  @override
  Future<List<FinePolicy>> getFinePolicies(String token) async => _list(
        await _client.get('/api/admin/fine-policies', token: token),
        FinePolicy.fromJson,
      );
}
