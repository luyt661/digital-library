# Digital Sanctuary Flutter

Responsive Flutter client for the Library Management System. The app includes
member and admin experiences and reads live data through the API Gateway.

## Run the backend

From the repository root:

```bash
cd library-api
docker compose up -d
```

Verify the gateway:

```text
http://localhost:8080/actuator/health
```

## Run Flutter Web

Use a fixed web port because the Gateway CORS configuration allows this origin:

```bash
cd library-ui/mobile
/Users/huephan/Documents/flutter_sdk/bin/flutter run -d chrome \
  --web-port=50831 \
  --dart-define=API_BASE_URL=http://localhost:8080 \
  --dart-define=GOOGLE_CLIENT_ID=607952825946-ur6g9h0vb3gnuu6rnj1f3kch8udefdmb.apps.googleusercontent.com
```

Open `http://localhost:50831`.

## Other devices

- Android Emulator: use `API_BASE_URL=http://10.0.2.2:8080`.
- iOS Simulator: use `API_BASE_URL=http://localhost:8080`.
- Physical device: use the computer's LAN IP, for example
  `API_BASE_URL=http://192.168.1.10:8080`.

## Verification

```bash
/Users/huephan/Documents/flutter_sdk/bin/flutter test
/Users/huephan/Documents/flutter_sdk/bin/flutter analyze
/Users/huephan/Documents/flutter_sdk/bin/flutter build web \
  --dart-define=API_BASE_URL=http://localhost:8080
```

The API base URL defaults to `http://localhost:8080`, so the define may be
omitted for local Chrome development.
