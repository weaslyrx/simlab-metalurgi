create extension if not exists pgcrypto;
create table users(id serial primary key, username text unique not null, nama text not null,
 role text not null check(role in('admin','asisten','mahasiswa')), password text not null);
create table sesi(hari int, shift int, kelompok int not null default 1, primary key(hari,shift));
insert into sesi(hari,shift) select h,s from generate_series(1,6) h, generate_series(1,2) s;
create table ketersediaan(user_id int references users, hari int, shift int, status text not null, kegiatan text, primary key(user_id,hari,shift));
create table anggota(user_id int primary key references users, hari int not null, shift int not null, nomor int not null);
create table jadwal(id serial primary key, user_id int not null references users, tanggal date not null,
 status text not null default 'terjadwal', unique(user_id,tanggal) deferrable initially deferred);
create table presensi(jadwal_id int references jadwal on delete cascade, shift int, waktu timestamptz default now(), primary key(jadwal_id,shift));
create table tukar(id serial primary key, asal int references jadwal, tujuan int references jadwal,
 pemohon int references users, rekan int references users, status text not null default 'menunggu_rekan');
-- GANTI password ini sebelum dijalankan
insert into users(username,nama,role,password) values('admin','Admin Lab','admin',crypt('GantiSaya123',gen_salt('bf')));
