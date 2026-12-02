import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app.dart';
import 'core/network/api_client.dart';
import 'core/session/session_controller.dart';
import 'core/session/session_store.dart';
import 'features/auth/data/auth_repository.dart';
import 'features/library/data/library_repository.dart';
import 'features/member/data/member_profile_repository.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final preferences = await SharedPreferences.getInstance();
  final client = ApiClient();
  final session = SessionController(
    authRepository: ApiAuthRepository(client),
    store: SharedPreferencesSessionStore(preferences),
  );
  await session.restore();

  runApp(
    LibraryApp(
      session: session,
      repository: ApiLibraryRepository(client),
      profileRepository: ApiMemberProfileRepository(client),
    ),
  );
}
