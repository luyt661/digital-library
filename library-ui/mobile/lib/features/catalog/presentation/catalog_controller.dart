import 'package:flutter/foundation.dart';

import '../domain/book.dart';

class CatalogController extends ChangeNotifier {
  List<Book> books = const [];
  String query = '';
  int? categoryId;
  String? type;

  List<Book> get filteredBooks => filter(
        books,
        query: query,
        categoryId: categoryId,
        type: type,
      );

  static List<Book> filter(
    List<Book> books, {
    String query = '',
    int? categoryId,
    String? type,
  }) {
    final normalized = query.trim().toLowerCase();
    return books.where((book) {
      final matchesQuery = normalized.isEmpty ||
          book.title.toLowerCase().contains(normalized) ||
          book.isbn.toLowerCase().contains(normalized);
      final matchesCategory =
          categoryId == null || book.categoryId == categoryId;
      final matchesType = type == null || book.type == type;
      return matchesQuery && matchesCategory && matchesType;
    }).toList();
  }

  void updateQuery(String value) {
    query = value;
    notifyListeners();
  }

  void updateCategory(int? value) {
    categoryId = value;
    notifyListeners();
  }

  void updateType(String? value) {
    type = value;
    notifyListeners();
  }
}
