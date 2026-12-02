import 'package:flutter/material.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:provider/provider.dart';

import 'core/config/app_config.dart';
import 'core/network/api_client.dart';
import 'core/session/session_controller.dart';
import 'core/theme/app_theme.dart';
import 'core/widgets/brand_mark.dart';
import 'features/admin/presentation/admin_shell.dart';
import 'features/auth/presentation/login_screen.dart';
import 'features/library/data/library_repository.dart';
import 'features/member/data/member_profile_repository.dart';
import 'features/member/presentation/member_shell.dart';

class LibraryApp extends StatelessWidget {
  const LibraryApp({
    super.key,
    required this.session,
    required this.repository,
    required this.profileRepository,
  });

  final SessionController session;
  final LibraryRepository repository;
  final MemberProfileRepository profileRepository;

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: session),
        Provider<LibraryRepository>.value(value: repository),
        Provider<MemberProfileRepository>.value(value: profileRepository),
      ],
      child: MaterialApp(
        title: 'Digital Sanctuary',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light,
        home: const _SessionRoot(),
      ),
    );
  }
}

class _SessionRoot extends StatelessWidget {
  const _SessionRoot();

  Future<void> _googleLogin(SessionController session) async {
    final google = GoogleSignIn(
      clientId: AppConfig.googleClientId,
      scopes: const ['email', 'profile'],
    );
    final account = await google.signIn();
    if (account == null) return;
    final authentication = await account.authentication;
    final idToken = authentication.idToken;
    if (idToken == null || idToken.isEmpty) {
      throw const ApiException('Google did not return an identity token.');
    }
    await session.loginWithGoogle(idToken);
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    switch (session.status) {
      case SessionStatus.restoring:
        return const Scaffold(
          body: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                BrandMark(),
                SizedBox(height: 24),
                CircularProgressIndicator(),
              ],
            ),
          ),
        );
      case SessionStatus.signedOut:
        return LoginScreen(
          onGoogleLogin: () => _googleLogin(session),
          onEmailLogin: session.login,
        );
      case SessionStatus.signedIn:
        if (session.user == null) return const SizedBox.shrink();
        if (SessionController.hasAdminAccess(session.user!)) {
          return const AdminShell();
        }
        if (SessionController.hasMemberAccess(session.user!)) {
          return const MemberShell();
        }
        return _UnsupportedRoleScreen(
          role: session.user!.normalizedRole,
          onLogout: session.logout,
        );
    }
  }
}

class _UnsupportedRoleScreen extends StatelessWidget {
  const _UnsupportedRoleScreen({
    required this.role,
    required this.onLogout,
  });

  final String role;
  final VoidCallback onLogout;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.lock_outline, size: 42),
                const SizedBox(height: 16),
                Text(
                  'Role not supported',
                  style: Theme.of(context).textTheme.headlineMedium,
                ),
                const SizedBox(height: 8),
                Text(
                  'The role "$role" cannot access this application.',
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 20),
                OutlinedButton.icon(
                  onPressed: onLogout,
                  icon: const Icon(Icons.logout),
                  label: const Text('Sign out'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
