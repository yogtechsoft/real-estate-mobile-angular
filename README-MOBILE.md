# Real Estate Agency — Angular + Capacitor mobile client

This package keeps the original Java 11 / Spring Boot 2.7 / MySQL backend and adds an Angular 19 + Capacitor 7 mobile client.

## Included in this conversion
- Angular standalone app and routes for Home, Property Search, Property Detail, About and Contact.
- Mobile responsive layout and Capacitor Android/iOS project configuration.
- Spring REST endpoints for public property list and property detail; featured properties are selected from the public list.
- Public API CORS configuration for Angular dev server and Capacitor WebViews.
- Existing Thymeleaf website and existing domain/database code are retained.

## Important scope note
This is the first mobile conversion layer, not a full migration of every Thymeleaf portal screen. The existing project contains customer account, agent and administrator workflows (including uploads, inquiry assignment, appointments, reports and audit). Those screens still need dedicated REST endpoints and mobile UI, and secure mobile authentication must be implemented before those protected workflows are enabled in the app. Existing Spring Security form-login remains in place; do not assume browser form login is a mobile token-auth implementation.

## Backend setup
1. Open `real-estate-agency-phase1` in IntelliJ.
2. Use JDK 11 and MySQL 8.
3. Configure environment variables rather than storing credentials in source:
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - Optional `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD` (minimum 12 characters)
4. Start with `mvn spring-boot:run`.
5. Public endpoints:
   - `GET http://localhost:8080/api/properties`
   - `GET http://localhost:8080/api/properties/{id}`

## Angular setup
1. Install Node.js LTS (Node 20.19+ recommended) and npm.
2. Open `real-estate-agency-mobile` in VS Code.
3. Run `npm install`.
4. Run `npm start` and open `http://localhost:4200`.

Citizens can register in the app, sign in, and send an enquiry from a property detail page; submitting requires a signed-in citizen account, and the saved enquiry is available in the Spring Boot administrator inbox. Broker (AGENT) and administrator accounts sign in through the same form; those accounts must be created by an administrator. Their dashboard links to the existing role-protected Spring portal. API login and enquiries use the Spring session and CSRF token.

The default API base URL is `http://localhost:8080/api`, configured in `src/app/services/api.ts`. For a physical Android/iPhone device, use a backend host reachable from the device and configure the Spring CORS allowed origins to match the app origin. Do not use localhost on a physical device because it refers to the phone itself. Deploy backend with HTTPS before production.

## Android
- Install Android Studio and Android SDK.
- Run `npx cap add android` once.
- Run `npm run android:sync`.
- Run `npm run android:open`, then build APK/AAB from Android Studio.

## iOS
- iOS build/signing requires macOS with Xcode and Apple Developer signing setup.
- On a Mac run `npx cap add ios`, `npm run ios:sync`, then `npm run ios:open`.

## GitHub Actions mobile builds

`.github/workflows/mobile-build.yml` builds an Android debug APK and a signed iOS IPA on pushes to `main` or when started manually from the Actions tab. Download `real-estate-android-apk` and `real-estate-ios-ipa` from the completed workflow run's artifacts. The Android debug APK can be installed for testing. The iOS job needs valid Apple signing assets before it can succeed.

Add these under the repository's **Settings → Secrets and variables → Actions → New repository secret**:

- `IOS_CERTIFICATE_BASE64`: base64-encoded Apple Distribution `.p12` certificate.
- `IOS_CERTIFICATE_PASSWORD`: password used when exporting that `.p12`.
- `IOS_PROVISIONING_PROFILE_BASE64`: base64-encoded provisioning profile for `com.yogtech.realestate`.
- `IOS_TEAM_ID`: Apple Developer Team ID matching the certificate and profile.

On Windows PowerShell, encode the signing files locally and paste the output directly into the corresponding GitHub secret (do not commit these values):

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\distribution.p12"))
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\profile.mobileprovision"))
```

When manually starting the workflow, select `app-store-connect` for a TestFlight/App Store distribution profile or `ad-hoc` for a profile containing the test devices' registered UDIDs. The `main` push uses `app-store-connect` by default; set the repository Actions variable `IOS_EXPORT_METHOD` to `ad-hoc` to change that default. An Ad Hoc IPA only installs on devices included in its provisioning profile. Apple signing requires an Apple Developer account and matching distribution certificate/profile.

## Notes
- Replace the sample agency name, contact details and demo imagery before publishing.
- API errors are surfaced in the UI when the Spring Boot service is unavailable.
- Database schema and existing business logic are not replaced by the Angular client.
