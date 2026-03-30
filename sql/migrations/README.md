# SQL Migrations

App nay khong con dung `1` file init duy nhat. Schema duoc quan ly bang cac file SQL versioned trong thu muc nay.

## Nguyen tac

- Khong sua file migration da tung chay tren database that.
- Moi thay doi schema phai tao file moi theo thu tu tang dan: `001_...sql`, `002_...sql`, `003_...sql`.
- Uu tien viet migration theo kieu an toan:
  - `IF OBJECT_ID(...) IS NULL`
  - `IF COL_LENGTH(...) IS NULL`
  - `IF NOT EXISTS (...)`
- Neu can sua du lieu cu, viet ro `UPDATE` / `INSERT` trong migration moi.

## Cach tao migration moi

Chay:

```bat
new-migration.bat add_member_avatar
```

File moi se duoc tao trong thu muc nay voi so thu tu tiep theo.

## Cach app ap dung migration

- Khi app start, `db.js` se doc tat ca file `.sql` trong thu muc nay theo thu tu ten file.
- App luu lich su da chay vao bang `dbo.SchemaMigrationHistory`.
- Moi file duoc gan checksum SHA-256.
- Neu mot migration da chay bi sua noi dung, app se dung va bao loi ro rang.

## Ve file SQL lon kieu dump/refactor

Neu ban co mot file lon nhu `ddbvbt.sql`:

- Khong nen thay the migration cu da chay.
- Neu file do chi bo sung cot/bang, hay tach thanh migration moi.
- Neu file do doi hoan toan ten bang/quan he, can refactor backend de dung schema moi. Truong hop nay khong phai la "update SQL" don thuan.
