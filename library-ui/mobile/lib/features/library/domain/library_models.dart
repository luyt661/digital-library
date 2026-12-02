class Category {
  const Category({
    required this.id,
    required this.name,
    this.description = '',
    this.status = '',
  });

  final int id;
  final String name;
  final String description;
  final String status;

  factory Category.fromJson(Map<String, dynamic> json) => Category(
        id: (json['categoryId'] as num?)?.toInt() ?? 0,
        name: json['name']?.toString() ?? 'Category',
        description: json['description']?.toString() ?? '',
        status: json['status']?.toString() ?? '',
      );
}

class Author {
  const Author({required this.id, required this.name});

  final int id;
  final String name;

  factory Author.fromJson(Map<String, dynamic> json) => Author(
        id: (json['authorId'] as num?)?.toInt() ?? 0,
        name: json['fullName']?.toString() ?? 'Unknown author',
      );
}

class LoanItem {
  const LoanItem({
    required this.id,
    required this.bookId,
    required this.copyId,
    required this.status,
    required this.dueAt,
    required this.renewalCount,
  });

  final int id;
  final int bookId;
  final int copyId;
  final String status;
  final DateTime? dueAt;
  final int renewalCount;

  bool get isOverdue =>
      dueAt != null && dueAt!.isBefore(DateTime.now()) && status != 'RETURNED';

  factory LoanItem.fromJson(Map<String, dynamic> json) => LoanItem(
        id: (json['loanItemId'] as num?)?.toInt() ?? 0,
        bookId: (json['bookId'] as num?)?.toInt() ?? 0,
        copyId: (json['copyId'] as num?)?.toInt() ?? 0,
        status: json['status']?.toString() ?? '',
        dueAt: DateTime.tryParse(json['dueAt']?.toString() ?? ''),
        renewalCount: (json['renewalCount'] as num?)?.toInt() ?? 0,
      );
}

class Loan {
  const Loan({
    required this.id,
    required this.memberId,
    required this.status,
    required this.borrowedAt,
    required this.items,
  });

  final int id;
  final int memberId;
  final String status;
  final DateTime? borrowedAt;
  final List<LoanItem> items;

  factory Loan.fromJson(Map<String, dynamic> json) => Loan(
        id: (json['loanId'] as num?)?.toInt() ?? 0,
        memberId: (json['memberId'] as num?)?.toInt() ?? 0,
        status: json['status']?.toString() ?? '',
        borrowedAt: DateTime.tryParse(json['borrowedAt']?.toString() ?? ''),
        items: (json['items'] as List? ?? const [])
            .map((item) =>
                LoanItem.fromJson(Map<String, dynamic>.from(item as Map)))
            .toList(),
      );
}

class LibraryNotification {
  const LibraryNotification({
    required this.id,
    required this.title,
    required this.message,
    required this.status,
    required this.type,
    this.createdAt,
  });

  final int id;
  final String title;
  final String message;
  final String status;
  final String type;
  final DateTime? createdAt;

  bool get isUnread => status == 'UNREAD' || status == 'PENDING';

  factory LibraryNotification.fromJson(Map<String, dynamic> json) =>
      LibraryNotification(
        id: (json['notificationId'] as num?)?.toInt() ?? 0,
        title: json['title']?.toString() ??
            json['notificationType']?.toString() ??
            'Library update',
        message: json['message']?.toString() ?? '',
        status: json['status']?.toString() ?? '',
        type: json['notificationType']?.toString() ?? '',
        createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? ''),
      );
}

class MemberSummary {
  const MemberSummary({
    required this.id,
    required this.email,
    required this.fullName,
    required this.role,
    required this.status,
    required this.membershipNumber,
  });

  final int id;
  final String email;
  final String fullName;
  final String role;
  final String status;
  final String membershipNumber;

  factory MemberSummary.fromJson(Map<String, dynamic> json) => MemberSummary(
        id: (json['memberId'] as num?)?.toInt() ?? 0,
        email: json['email']?.toString() ?? '',
        fullName: json['fullName']?.toString() ?? 'Library member',
        role: json['role']?.toString() ?? 'MEMBER',
        status: json['status']?.toString() ?? '',
        membershipNumber: json['membershipNumber']?.toString() ?? '',
      );
}

class FinePolicy {
  const FinePolicy({
    required this.id,
    required this.name,
    required this.dailyRate,
    required this.graceDays,
    required this.active,
  });

  final int id;
  final String name;
  final double dailyRate;
  final int graceDays;
  final bool active;

  factory FinePolicy.fromJson(Map<String, dynamic> json) => FinePolicy(
        id: (json['finePolicyId'] as num?)?.toInt() ??
            (json['policyId'] as num?)?.toInt() ??
            0,
        name: json['name']?.toString() ?? 'Fine policy',
        dailyRate: (json['dailyRate'] as num?)?.toDouble() ?? 0,
        graceDays: (json['graceDays'] as num?)?.toInt() ?? 0,
        active: json['active'] == true || json['isActive'] == true,
      );
}
