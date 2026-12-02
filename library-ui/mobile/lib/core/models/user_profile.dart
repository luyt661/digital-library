class UserProfile {
  const UserProfile({
    required this.memberId,
    required this.email,
    required this.fullName,
    required this.role,
    this.membershipNumber = '',
    this.avatarUrl,
    this.status,
    this.maxActiveLoans,
    this.joinedAt,
    this.phone,
    this.dateOfBirth,
    this.gender,
  });

  final int memberId;
  final String email;
  final String fullName;
  final String role;
  final String membershipNumber;
  final String? avatarUrl;
  final String? status;
  final int? maxActiveLoans;
  final String? joinedAt;
  final String? phone;
  final String? dateOfBirth;
  final String? gender;

  String get normalizedRole => role.trim().toUpperCase();

  bool get isAdmin =>
      normalizedRole == 'ADMIN' || normalizedRole == 'LIBRARIAN';
  bool get isMember => normalizedRole == 'MEMBER';

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    final email = json['email']?.toString() ?? '';
    return UserProfile(
      memberId: (json['memberId'] as num?)?.toInt() ?? 0,
      email: email,
      fullName: json['fullName']?.toString() ??
          (email.isEmpty ? 'Library member' : email.split('@').first),
      role: (json['role']?.toString() ?? 'MEMBER').trim().toUpperCase(),
      membershipNumber: json['membershipNumber']?.toString() ?? '',
      avatarUrl: json['avatarUrl']?.toString(),
      status: json['status']?.toString(),
      maxActiveLoans: (json['maxActiveLoans'] as num?)?.toInt(),
      joinedAt: json['joinedAt']?.toString(),
      phone: json['phone']?.toString(),
      dateOfBirth: json['dateOfBirth']?.toString(),
      gender: json['gender']?.toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'memberId': memberId,
        'email': email,
        'fullName': fullName,
        'role': normalizedRole,
        'membershipNumber': membershipNumber,
        'avatarUrl': avatarUrl,
        'status': status,
        'maxActiveLoans': maxActiveLoans,
        'joinedAt': joinedAt,
        'phone': phone,
        'dateOfBirth': dateOfBirth,
        'gender': gender,
      };
}
