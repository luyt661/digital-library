import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';

import '../../../core/config/app_config.dart';
import '../../../core/models/user_profile.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import 'member_profile_controller.dart';

class MemberProfileScreen extends StatefulWidget {
  const MemberProfileScreen({
    super.key,
    required this.controller,
    required this.onLogout,
  });

  final MemberProfileController controller;
  final VoidCallback onLogout;

  @override
  State<MemberProfileScreen> createState() => _MemberProfileScreenState();
}

class _MemberProfileScreenState extends State<MemberProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _dateController = TextEditingController();
  String _gender = '';

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _dateController.dispose();
    super.dispose();
  }

  void _beginEditing(UserProfile profile) {
    _nameController.text = profile.fullName;
    _phoneController.text = profile.phone ?? '';
    _dateController.text = profile.dateOfBirth ?? '';
    _gender = profile.gender ?? '';
    widget.controller.beginEditing();
  }

  Future<void> _chooseDate() async {
    final current = DateTime.tryParse(_dateController.text);
    final selected = await showDatePicker(
      context: context,
      initialDate: current ?? DateTime(2000),
      firstDate: DateTime(1900),
      lastDate: DateTime.now().subtract(const Duration(days: 1)),
    );
    if (selected == null) return;
    setState(() {
      _dateController.text =
          '${selected.year}-${selected.month.toString().padLeft(2, '0')}-'
          '${selected.day.toString().padLeft(2, '0')}';
    });
  }

  Future<void> _chooseAvatar() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: const ['jpg', 'jpeg', 'png'],
      withData: true,
    );
    if (result == null) return;
    final file = result.files.single;
    final bytes = file.bytes;
    if (bytes == null) {
      _showMessage('Could not read the selected image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      _showMessage('Profile image must not exceed 5 MB.');
      return;
    }
    await widget.controller.uploadAvatar(bytes: bytes, fileName: file.name);
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    await widget.controller.save(
      fullName: _nameController.text,
      phone: _phoneController.text,
      dateOfBirth: _dateController.text.isEmpty ? null : _dateController.text,
      gender: _gender,
    );
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: widget.controller,
      builder: (context, _) {
        final state = widget.controller;
        if (state.loading) {
          return const Center(child: CircularProgressIndicator());
        }
        if (state.error != null && state.profile.memberId == 0) {
          return AppStateView(
            icon: Icons.cloud_off_outlined,
            title: 'Could not load your profile',
            message: state.error!,
            actionLabel: 'Try again',
            onAction: state.load,
          );
        }

        final profile = state.profile;
        return ListView(
          padding: const EdgeInsets.fromLTRB(20, 24, 20, 110),
          children: [
            Text(
              'Account',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: AppColors.primary,
                    fontWeight: FontWeight.w700,
                  ),
            ),
            const SizedBox(height: 4),
            Text(
              'Member Profile',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            const SizedBox(height: 6),
            const Text(
              'Personal details and library membership information.',
              style: TextStyle(color: AppColors.muted),
            ),
            if (state.error != null || state.success != null) ...[
              const SizedBox(height: 18),
              _StatusBanner(
                message: state.error ?? state.success!,
                error: state.error != null,
              ),
            ],
            const SizedBox(height: 24),
            LayoutBuilder(
              builder: (context, constraints) {
                final desktop = constraints.maxWidth >= 820;
                final summary = _ProfileSummary(
                  profile: profile,
                  uploading: state.uploading,
                  onChangeAvatar: _chooseAvatar,
                );
                final details = Column(
                  children: [
                    _PersonalInformationCard(
                      profile: profile,
                      editing: state.editing,
                      saving: state.saving,
                      formKey: _formKey,
                      nameController: _nameController,
                      phoneController: _phoneController,
                      dateController: _dateController,
                      gender: _gender,
                      onGenderChanged: (value) =>
                          setState(() => _gender = value ?? ''),
                      onDatePressed: _chooseDate,
                      onEdit: () => _beginEditing(profile),
                      onCancel: state.cancelEditing,
                      onSave: _save,
                    ),
                    const SizedBox(height: 20),
                    _MembershipInformationCard(profile: profile),
                  ],
                );

                if (desktop) {
                  return Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SizedBox(width: 280, child: summary),
                      const SizedBox(width: 24),
                      Expanded(child: details),
                    ],
                  );
                }
                return Column(
                  children: [
                    summary,
                    const SizedBox(height: 20),
                    details,
                  ],
                );
              },
            ),
            const SizedBox(height: 22),
            Align(
              alignment: Alignment.centerLeft,
              child: OutlinedButton.icon(
                onPressed: widget.onLogout,
                icon: const Icon(Icons.logout),
                label: const Text('Sign out'),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _ProfileSummary extends StatelessWidget {
  const _ProfileSummary({
    required this.profile,
    required this.uploading,
    required this.onChangeAvatar,
  });

  final UserProfile profile;
  final bool uploading;
  final VoidCallback onChangeAvatar;

  @override
  Widget build(BuildContext context) {
    final initial = profile.fullName.isEmpty
        ? (profile.email.isEmpty ? 'M' : profile.email[0].toUpperCase())
        : profile.fullName[0].toUpperCase();
    final avatarUrl = AppConfig.resolveApiUrl(profile.avatarUrl);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            SizedBox(
              width: 116,
              height: 96,
              child: Stack(
                clipBehavior: Clip.none,
                alignment: Alignment.center,
                children: [
                  CircleAvatar(
                    radius: 48,
                    backgroundColor: AppColors.mutedSurface,
                    child: ClipOval(
                      child: avatarUrl.isEmpty
                          ? _AvatarFallback(initial: initial)
                          : Image.network(
                              avatarUrl,
                              width: 96,
                              height: 96,
                              fit: BoxFit.cover,
                              errorBuilder: (_, __, ___) =>
                                  _AvatarFallback(initial: initial),
                            ),
                    ),
                  ),
                  Positioned(
                    left: -2,
                    child: IconButton.filled(
                      onPressed: uploading ? null : onChangeAvatar,
                      tooltip: 'Change profile image',
                      icon: uploading
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Icon(Icons.photo_camera_outlined, size: 19),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Text(
              profile.fullName,
              textAlign: TextAlign.center,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 5),
            Text(
              profile.email,
              textAlign: TextAlign.center,
              style: const TextStyle(color: AppColors.muted),
            ),
            const SizedBox(height: 14),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: AppColors.blueSoft,
                borderRadius: BorderRadius.circular(6),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.verified_outlined,
                      size: 16, color: AppColors.primary),
                  const SizedBox(width: 6),
                  Text(
                    profile.normalizedRole,
                    style: const TextStyle(
                      color: AppColors.primary,
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 22),
            const Divider(height: 1),
            const SizedBox(height: 18),
            _SummaryValue(label: 'Status', value: profile.status),
            const SizedBox(height: 14),
            _SummaryValue(
              label: 'Loan limit',
              value: profile.maxActiveLoans?.toString(),
            ),
          ],
        ),
      ),
    );
  }
}

class _AvatarFallback extends StatelessWidget {
  const _AvatarFallback({required this.initial});

  final String initial;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 96,
      height: 96,
      child: ColoredBox(
        color: AppColors.mutedSurface,
        child: Center(
          child: Text(
            initial,
            style: const TextStyle(
              color: AppColors.primary,
              fontSize: 34,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
      ),
    );
  }
}

class _SummaryValue extends StatelessWidget {
  const _SummaryValue({required this.label, required this.value});

  final String label;
  final String? value;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(label, style: const TextStyle(color: AppColors.muted)),
        ),
        Flexible(
          child: Text(
            _provided(value),
            textAlign: TextAlign.right,
            style: const TextStyle(fontWeight: FontWeight.w700),
          ),
        ),
      ],
    );
  }
}

class _PersonalInformationCard extends StatelessWidget {
  const _PersonalInformationCard({
    required this.profile,
    required this.editing,
    required this.saving,
    required this.formKey,
    required this.nameController,
    required this.phoneController,
    required this.dateController,
    required this.gender,
    required this.onGenderChanged,
    required this.onDatePressed,
    required this.onEdit,
    required this.onCancel,
    required this.onSave,
  });

  final UserProfile profile;
  final bool editing;
  final bool saving;
  final GlobalKey<FormState> formKey;
  final TextEditingController nameController;
  final TextEditingController phoneController;
  final TextEditingController dateController;
  final String gender;
  final ValueChanged<String?> onGenderChanged;
  final VoidCallback onDatePressed;
  final VoidCallback onEdit;
  final VoidCallback onCancel;
  final VoidCallback onSave;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Column(
        children: [
          _CardHeader(
            title: 'Personal information',
            subtitle:
                'Contact and identity details associated with this account.',
            action: editing
                ? null
                : FilledButton.icon(
                    onPressed: onEdit,
                    icon: const Icon(Icons.edit_outlined, size: 17),
                    label: const Text('Edit profile'),
                  ),
          ),
          const Divider(height: 1),
          if (editing)
            Form(
              key: formKey,
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  children: [
                    LayoutBuilder(
                      builder: (context, constraints) {
                        final wide = constraints.maxWidth >= 560;
                        final fields = [
                          TextFormField(
                            controller: nameController,
                            decoration:
                                const InputDecoration(labelText: 'Full name'),
                            maxLength: 100,
                            validator: (value) =>
                                (value?.trim().length ?? 0) < 2
                                    ? 'Enter at least 2 characters'
                                    : null,
                          ),
                          TextFormField(
                            controller: phoneController,
                            decoration: const InputDecoration(
                                labelText: 'Phone number'),
                            keyboardType: TextInputType.phone,
                            maxLength: 30,
                          ),
                          TextFormField(
                            controller: dateController,
                            readOnly: true,
                            onTap: onDatePressed,
                            decoration: InputDecoration(
                              labelText: 'Date of birth',
                              suffixIcon: IconButton(
                                tooltip: 'Choose date',
                                onPressed: onDatePressed,
                                icon: const Icon(Icons.calendar_today_outlined),
                              ),
                            ),
                          ),
                          DropdownButtonFormField<String>(
                            value: gender,
                            decoration:
                                const InputDecoration(labelText: 'Gender'),
                            items: const [
                              DropdownMenuItem(
                                  value: '',
                                  child: Text('Prefer not to specify')),
                              DropdownMenuItem(
                                  value: 'MALE', child: Text('Male')),
                              DropdownMenuItem(
                                  value: 'FEMALE', child: Text('Female')),
                              DropdownMenuItem(
                                  value: 'OTHER', child: Text('Other')),
                              DropdownMenuItem(
                                value: 'PREFER_NOT_TO_SAY',
                                child: Text('Prefer not to say'),
                              ),
                            ],
                            onChanged: onGenderChanged,
                          ),
                        ];
                        if (!wide) {
                          return Column(
                            children: [
                              for (final field in fields) ...[
                                field,
                                const SizedBox(height: 12),
                              ],
                            ],
                          );
                        }
                        return Wrap(
                          spacing: 16,
                          runSpacing: 16,
                          children: [
                            for (final field in fields)
                              SizedBox(
                                width: (constraints.maxWidth - 16) / 2,
                                child: field,
                              ),
                          ],
                        );
                      },
                    ),
                    const Divider(height: 32),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        OutlinedButton.icon(
                          onPressed: saving ? null : onCancel,
                          icon: const Icon(Icons.close),
                          label: const Text('Cancel'),
                        ),
                        const SizedBox(width: 10),
                        FilledButton.icon(
                          onPressed: saving ? null : onSave,
                          icon: saving
                              ? const SizedBox(
                                  width: 17,
                                  height: 17,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Icon(Icons.save_outlined),
                          label: const Text('Save changes'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            )
          else
            _DetailsGrid(
              items: [
                _Detail(Icons.person_outline, 'Full name', profile.fullName),
                _Detail(Icons.phone_outlined, 'Phone number', profile.phone),
                _Detail(Icons.calendar_month_outlined, 'Date of birth',
                    _date(profile.dateOfBirth)),
                _Detail(Icons.account_circle_outlined, 'Gender',
                    _genderLabel(profile.gender)),
              ],
            ),
        ],
      ),
    );
  }
}

class _MembershipInformationCard extends StatelessWidget {
  const _MembershipInformationCard({required this.profile});

  final UserProfile profile;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Column(
        children: [
          const _CardHeader(
            title: 'Membership information',
            subtitle: 'Account identifiers and library access details.',
          ),
          const Divider(height: 1),
          _DetailsGrid(
            items: [
              _Detail(Icons.mail_outline, 'Email address', profile.email),
              _Detail(Icons.verified_outlined, 'Membership number',
                  profile.membershipNumber),
              _Detail(Icons.shield_outlined, 'Account role', profile.role),
              _Detail(Icons.calendar_month_outlined, 'Member since',
                  _date(profile.joinedAt)),
            ],
          ),
        ],
      ),
    );
  }
}

class _CardHeader extends StatelessWidget {
  const _CardHeader({
    required this.title,
    required this.subtitle,
    this.action,
  });

  final String title;
  final String subtitle;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 5),
                Text(
                  subtitle,
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ),
          if (action != null) ...[
            const SizedBox(width: 12),
            action!,
          ],
        ],
      ),
    );
  }
}

class _Detail {
  const _Detail(this.icon, this.label, this.value);

  final IconData icon;
  final String label;
  final String? value;
}

class _DetailsGrid extends StatelessWidget {
  const _DetailsGrid({required this.items});

  final List<_Detail> items;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final columns = constraints.maxWidth >= 560 ? 2 : 1;
          return GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: columns,
              childAspectRatio: columns == 1 ? 4.4 : 3.5,
              crossAxisSpacing: 28,
            ),
            itemCount: items.length,
            itemBuilder: (context, index) {
              final item = items[index];
              return Container(
                decoration: const BoxDecoration(
                  border: Border(bottom: BorderSide(color: AppColors.border)),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: AppColors.mutedSurface,
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child:
                          Icon(item.icon, size: 19, color: AppColors.primary),
                    ),
                    const SizedBox(width: 13),
                    Expanded(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            item.label,
                            style: const TextStyle(
                              color: AppColors.muted,
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            _provided(item.value),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontWeight: FontWeight.w600),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }
}

class _StatusBanner extends StatelessWidget {
  const _StatusBanner({required this.message, required this.error});

  final String message;
  final bool error;

  @override
  Widget build(BuildContext context) {
    final color = error ? AppColors.coral : AppColors.success;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: color.withOpacity(0.08),
        border: Border.all(color: color.withOpacity(0.25)),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Row(
        children: [
          Icon(error ? Icons.error_outline : Icons.check_circle_outline,
              color: color, size: 19),
          const SizedBox(width: 10),
          Expanded(child: Text(message, style: TextStyle(color: color))),
        ],
      ),
    );
  }
}

String _provided(String? value) =>
    value == null || value.trim().isEmpty ? 'Not provided' : value;

String _date(String? value) {
  if (value == null || value.isEmpty) return 'Not provided';
  final date = DateTime.tryParse(value);
  if (date == null) return value;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return '${date.day.toString().padLeft(2, '0')} '
      '${months[date.month - 1]} ${date.year}';
}

String _genderLabel(String? value) {
  switch (value) {
    case 'MALE':
      return 'Male';
    case 'FEMALE':
      return 'Female';
    case 'OTHER':
      return 'Other';
    case 'PREFER_NOT_TO_SAY':
      return 'Prefer not to say';
    default:
      return 'Not provided';
  }
}
