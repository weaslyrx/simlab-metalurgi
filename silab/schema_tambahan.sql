create table laboratorium(id serial primary key, kode text unique not null, nama text not null);
create table ruangan(id serial primary key, lab_id int not null references laboratorium on delete cascade, nama text not null, kapasitas int not null check(kapasitas>0));
create table laboran_lab(user_id int references users on delete cascade, lab_id int references laboratorium on delete cascade, primary key(user_id,lab_id));
create table periode(id int primary key default 1 check(id=1), nama text not null default 'Periode praktikum', buka boolean not null default true, terbit boolean not null default false);
insert into periode default values;
create table notifikasi(id serial primary key, user_id int not null references users on delete cascade, pesan text not null, waktu timestamptz default now());
