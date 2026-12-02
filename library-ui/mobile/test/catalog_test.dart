import 'package:flutter_test/flutter_test.dart';
import 'package:lab1/features/catalog/domain/book.dart';
import 'package:lab1/features/catalog/presentation/catalog_controller.dart';

void main() {
  test('book decodes the backend payload', () {
    final book = Book.fromJson({
      'bookId': 7,
      'isbn': '9780747542155',
      'title': 'Harry Potter and the Prisoner of Azkaban',
      'publicationYear': 1999,
      'language': 'English',
      'bookType': 'PHYSICAL',
      'status': 'ACTIVE',
      'authorId': 1,
      'publisherId': 1,
      'categoryId': 1,
    });

    expect(book.id, 7);
    expect(book.title, contains('Prisoner of Azkaban'));
    expect(book.isPhysical, isTrue);
  });

  test('catalog filters books by title and ISBN without case sensitivity', () {
    const books = [
      Book(
        id: 1,
        isbn: 'AAA-101',
        title: 'Clean Architecture',
        language: 'English',
        type: 'PHYSICAL',
        status: 'ACTIVE',
        authorId: 1,
        publisherId: 1,
        categoryId: 1,
      ),
      Book(
        id: 2,
        isbn: 'BBB-202',
        title: 'Artificial Intelligence',
        language: 'English',
        type: 'DIGITAL',
        status: 'ACTIVE',
        authorId: 2,
        publisherId: 1,
        categoryId: 2,
      ),
    ];

    expect(CatalogController.filter(books, query: 'architecture').single.id, 1);
    expect(CatalogController.filter(books, query: 'bbb-202').single.id, 2);
  });
}
