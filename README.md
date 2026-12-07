# Down Payment EMI Calculator

A React + Vite + Capacitor Android app with:
- EMI calculator
- Down payment calculator
- Estimated interest-rate calculator (from EMI)
- Loan tenure estimator (years and months)
- Loan comparison

## Build locally
1. `npm install`
2. `npm run build`
3. `npx cap add android`
4. `npx cap sync android`
5. `cd android && ./gradlew assembleDebug`

## GitHub Actions
Upload this project to a new GitHub repository on the `main` branch. Open **Actions** and run **Build Android APK**. Download the APK from the successful workflow run's Artifacts section.

Note: this workflow creates a debug APK for testing. A signed release build and Play Store listing require additional setup.
