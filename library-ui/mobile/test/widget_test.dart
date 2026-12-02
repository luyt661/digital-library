import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:lab1/features/auth/presentation/login_screen.dart';

void main() {
  testWidgets('login presents the library brand and Google action',
      (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: LoginScreen(),
      ),
    );

    expect(find.text('Library System'), findsOneWidget);
    expect(find.text('Continue with Google'), findsOneWidget);
    expect(find.byIcon(Icons.g_mobiledata_rounded), findsOneWidget);
  });
}
