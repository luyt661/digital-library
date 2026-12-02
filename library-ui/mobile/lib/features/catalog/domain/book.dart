class Book {
  const Book({
    required this.id,
    required this.isbn,
    required this.title,
    required this.language,
    required this.type,
    required this.status,
    required this.authorId,
    required this.publisherId,
    required this.categoryId,
    this.description = '',
    this.publicationYear,
  });

  final int id;
  final String isbn;
  final String title;
  final String description;
  final int? publicationYear;
  final String language;
  final String type;
  final String status;
  final int authorId;
  final int publisherId;
  final int categoryId;

  bool get isPhysical => type == 'PHYSICAL';

  factory Book.fromJson(Map<String, dynamic> json) => Book(
        id: (json['bookId'] as num?)?.toInt() ?? 0,
        isbn: json['isbn']?.toString() ?? '',
        title: json['title']?.toString() ?? 'Untitled book',
        description: json['description']?.toString() ?? '',
        publicationYear: (json['publicationYear'] as num?)?.toInt(),
        language: json['language']?.toString() ?? '',
        type: json['bookType']?.toString() ?? '',
        status: json['status']?.toString() ?? '',
        authorId: (json['authorId'] as num?)?.toInt() ?? 0,
        publisherId: (json['publisherId'] as num?)?.toInt() ?? 0,
        categoryId: (json['categoryId'] as num?)?.toInt() ?? 0,
      );
}
