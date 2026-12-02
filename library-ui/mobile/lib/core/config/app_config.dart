class AppConfig {
  const AppConfig._();

  static const apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:8080',
  );

  static const googleClientId = String.fromEnvironment(
    'GOOGLE_CLIENT_ID',
    defaultValue:
        '607952825946-ur6g9h0vb3gnuu6rnj1f3kch8udefdmb.apps.googleusercontent.com',
  );

  static String resolveApiUrl(String? path) {
    if (path == null || path.isEmpty || path.startsWith('http')) {
      return path ?? '';
    }
    return '${apiBaseUrl.replaceAll(RegExp(r'/$'), '')}/'
        '${path.replaceAll(RegExp(r'^/'), '')}';
  }
}
