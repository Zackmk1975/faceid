# Face ID Conference Checkin

Node.js + Express + SQL Server cho quan ly hoi nghi, thanh vien va diem danh bang khuon mat.

## Deploy web

1. Cai dependency:
   `npm install`

2. Tao file `.env` tu [`.env.example`](E:\Desktop\faceid-2\.env.example).

3. Bat buoc cau hinh khi deploy:
   `NODE_ENV=production`
   `APP_TOKEN_SECRET=<chuoi-bi-mat-rat-dai>`
   `DB_SERVER=<sql-host>`
   `DB_NAME=<database>`
   `DB_USER=<user>`
   `DB_PASSWORD=<password>`

4. Neu dung reverse proxy:
   `TRUST_PROXY=true`
   `CORS_ORIGINS=https://ten-mien-cua-ban`

5. Chay:
   `npm start`

## Luu y web hosting

- Trang checkin can `HTTPS` de truy cap camera. Khong co HTTPS thi browser se chan camera.
- Frontend mac dinh goi API cung domain dang host. Neu API o domain khac, set meta `faceid-api-base` hoac `window.__FACEID_API_BASE__`.
- Token dang nhap da doi sang token ky HMAC, khong phu thuoc RAM session.
- Anh upload/checkin duoc luu trong thu muc `uploads`; can map persistent storage neu deploy tren hosting/container.
- SQL migration tu dong chay khi app start.

## Schema migration

- Migration SQL nam trong [sql/migrations](E:\Desktop\faceid-2\sql\migrations).
- App luu lich su vao `dbo.SchemaMigrationHistory`.
- Khong sua lai file migration cu da tung chay tren DB that.
- Khi can them cot/bang moi, tao file moi bang:
  `new-migration.bat ten_thay_doi`
- Sau do viet SQL theo huong an toan:
  `IF OBJECT_ID(...) IS NULL`
  `IF COL_LENGTH(...) IS NULL`
  `IF NOT EXISTS (...)`

Neu ban co mot file SQL lon de doi ca schema, khong thay truc tiep file migration cu. Can tach no thanh cac migration moi, hoac refactor backend neu ten bang/quan he thay doi.

## Local khong can DB_PASSWORD

- Neu test tren may Windows voi `.\SQLEXPRESS`, co the dung:
  `DB_TRUSTED_CONNECTION=true`
- Luc do app se dung Windows Authentication va khong can `DB_USER` / `DB_PASSWORD`.
- `start-server.bat` da mac dinh tao `.env` theo che do nay.

## Tai khoan mac dinh

- `admin / admin123`

Can doi mat khau ngay sau khi deploy that.
