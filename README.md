# AquaTrack Admin Website

A simple admin-only monitoring website built with HTML, CSS, JavaScript, and Supabase.

## Pages
- `index.html`: Dashboard overview
- `users.html`: Student list and face-registration status
- `transactions.html`: Transaction history
- `monitoring.html`: Dispenser status and water level

## 1. Open the project
Open this folder in Visual Studio Code.

Run the website using the VS Code Live Server extension. Do not open the HTML files directly with `file://`.

## 2. Create Supabase project
1. Create a project at https://supabase.com/
2. Open SQL Editor.
3. Copy and run the contents of `sql/schema.sql`.
4. Open Project Settings > API.
5. Copy the Project URL and anon/public key.

## 3. Connect the website
Open `js/config.js` and replace:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_KEY`

Use only the anon/public key in frontend code. Never expose the service_role key.

## 4. Important security note
The SQL file contains read-only prototype policies so the dashboard can display data during development. Before using real student data or publishing the website, configure Supabase Authentication for admins and restrict all table access with appropriate Row Level Security policies. Do not store face images or biometric templates in this database starter.

## 5. Data note
The dashboard does not generate fake transactions or pretend to receive real sensor data. It displays records that exist in Supabase. A real dispenser integration must securely send transaction and sensor updates to the backend.
